import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus, PaymentStatus, Prisma, UserRole } from '@generated/prisma/client';
import { PrismaService } from '@config/prisma/prisma.service';
import { assertHotelAccess, HotelScopedUser } from '@common/utils/hotel-access';
import { PaymentSettlementService } from '@modules/payments/payment-settlement.service';
import { BookingExpiryService } from './booking-expiry.service';
import { UpdateBookingStatusDto } from './dto/update-booking-status.dto';
import {
  BOOKING_INCLUDE,
  BookingWithRelations,
  canCancelBooking,
  toAdminBookingItem,
  toBookingDTO,
  toNumber,
} from './booking.mapper';

const ADMIN_INCLUDE = {
  user: { select: { id: true, name: true, email: true, phone: true } },
  hotel: { select: { id: true, name: true, location: true, imageUrl: true } },
  room: { select: { id: true, type: true, price: true, capacity: true, quantity: true } },
} satisfies Prisma.BookingInclude;

export const HOTEL_CANCELLATION_REASON = 'Cancelada pelo hotel';

const VALID_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['COMPLETED', 'CANCELLED'],
  COMPLETED: [],
  CANCELLED: [],
};

@Injectable()
export class BookingsService {
  private readonly logger = new Logger(BookingsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly settlement: PaymentSettlementService,
    private readonly expiry: BookingExpiryService,
  ) {}

  /** Dashboard list (raw booking rows + user/hotel/room, money as numbers). */
  async findAll(user: HotelScopedUser, hotelId?: number, status?: BookingStatus) {
    const where = this.scopeWhere(user, hotelId);
    if (where === null) return [];
    await this.expiry.sweep();
    if (status) where.status = status;
    const bookings = await this.prisma.booking.findMany({
      where,
      include: ADMIN_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
    return bookings.map((b) => toAdminBookingItem(b));
  }

  async getStats(user: HotelScopedUser, hotelId?: number) {
    const where = this.scopeWhere(user, hotelId);
    if (where === null) {
      return { total: 0, pending: 0, confirmed: 0, completed: 0, cancelled: 0, totalRevenue: 0 };
    }
    const count = (status?: BookingStatus) =>
      this.prisma.booking.count({ where: status ? { ...where, status } : where });
    const [total, pending, confirmed, completed, cancelled, revenue] = await Promise.all([
      count(),
      count(BookingStatus.PENDING),
      count(BookingStatus.CONFIRMED),
      count(BookingStatus.COMPLETED),
      count(BookingStatus.CANCELLED),
      this.prisma.booking.aggregate({
        where: { ...where, status: { in: [BookingStatus.CONFIRMED, BookingStatus.COMPLETED] } },
        _sum: { totalPrice: true },
      }),
    ]);
    return {
      total,
      pending,
      confirmed,
      completed,
      cancelled,
      totalRevenue: toNumber(revenue._sum.totalPrice),
    };
  }

  async findOne(id: number, user: HotelScopedUser) {
    const booking = await this.loadAuthorized(
      id,
      user,
      'Você não tem permissão para ver esta reserva',
    );
    return { booking: toBookingDTO(booking) };
  }

  async cancel(id: number, user: HotelScopedUser, reason?: string) {
    const booking = await this.loadAuthorized(
      id,
      user,
      'Você não tem permissão para cancelar esta reserva',
    );
    if (!canCancelBooking(booking)) {
      throw new BadRequestException('Esta reserva já não pode ser cancelada');
    }
    await this.applyCancellation(booking, reason);
    const updated = await this.prisma.booking.findUniqueOrThrow({
      where: { id },
      include: BOOKING_INCLUDE,
    });
    const refunded = updated.paymentStatus === PaymentStatus.REFUNDED;
    return {
      booking: toBookingDTO(updated),
      message: refunded
        ? 'Reserva cancelada. O reembolso foi processado.'
        : 'Reserva cancelada com sucesso',
    };
  }

  async updateStatus(id: number, dto: UpdateBookingStatusDto, user: HotelScopedUser) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: BOOKING_INCLUDE,
    });
    if (!booking) throw new NotFoundException('Reserva não encontrada');
    assertHotelAccess(user, booking.hotelId);

    if (!VALID_TRANSITIONS[booking.status].includes(dto.status)) {
      throw new BadRequestException(
        `Transição de estado inválida: ${booking.status} → ${dto.status}`,
      );
    }

    if (dto.status === BookingStatus.CANCELLED) {
      await this.applyCancellation(booking, dto.reason?.trim() || HOTEL_CANCELLATION_REASON);
    } else {
      const changed = await this.prisma.booking.updateMany({
        where: { id, status: booking.status },
        data: { status: dto.status },
      });
      if (changed.count === 0) {
        throw new BadRequestException(
          'A reserva foi alterada entretanto. Atualize e tente novamente.',
        );
      }
    }
    const updated = await this.prisma.booking.findUniqueOrThrow({
      where: { id },
      include: ADMIN_INCLUDE,
    });
    return toAdminBookingItem(updated);
  }

  /** CANCELLED + cancelledAt + cancellationReason; refunds paid bookings through the payment provider first. */
  private async applyCancellation(booking: BookingWithRelations, rawReason?: string) {
    const reason = rawReason?.trim() || undefined;
    const refundedIds =
      booking.paymentStatus === PaymentStatus.PAID
        ? await this.settlement.refundSucceededPayments(booking.id)
        : [];

    await this.prisma.$transaction(async (tx) => {
      const changed = await tx.booking.updateMany({
        where: { id: booking.id, status: { in: [BookingStatus.PENDING, BookingStatus.CONFIRMED] } },
        data: {
          status: BookingStatus.CANCELLED,
          cancelledAt: new Date(),
          cancellationReason: reason ?? null,
          ...(refundedIds.length > 0 && { paymentStatus: PaymentStatus.REFUNDED }),
          ...(booking.paymentStatus === PaymentStatus.PENDING && {
            paymentStatus: PaymentStatus.FAILED,
          }),
        },
      });
      if (changed.count === 0) {
        throw new BadRequestException('Esta reserva já não pode ser cancelada');
      }
      await this.settlement.markCancelled(tx, booking.id, refundedIds);
    });
    this.logger.log(
      `Booking ${booking.confirmationCode ?? booking.id} cancelled${reason ? ` (${reason})` : ''}` +
        (refundedIds.length ? `, refunded ${refundedIds.length} payment(s)` : ''),
    );
  }

  /** Owner, admin of the booking's hotel, or superuser. */
  private async loadAuthorized(id: number, user: HotelScopedUser, denied: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: BOOKING_INCLUDE,
    });
    if (!booking) throw new NotFoundException('Reserva não encontrada');
    if (booking.userId === user.id) return booking;
    if (user.role !== UserRole.SUPERUSER && user.role !== UserRole.HOTEL_ADMIN) {
      throw new ForbiddenException(denied);
    }
    assertHotelAccess(user, booking.hotelId);
    return booking;
  }

  /** null = the user may not see anything for that hotel filter. */
  private scopeWhere(user: HotelScopedUser, hotelId?: number): Prisma.BookingWhereInput | null {
    if (user.role === UserRole.SUPERUSER) return hotelId ? { hotelId } : {};
    if (user.role === UserRole.HOTEL_ADMIN) {
      if (!user.hotelId || (hotelId && hotelId !== user.hotelId)) return null;
      return { hotelId: user.hotelId };
    }
    return { userId: user.id, ...(hotelId && { hotelId }) };
  }
}
