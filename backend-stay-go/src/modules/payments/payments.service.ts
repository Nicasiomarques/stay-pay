import {
  BadGatewayException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import {
  BookingStatus,
  PaymentStatus,
  PaymentTransactionStatus,
  UserRole,
} from '@generated/prisma/client';
import { PrismaService } from '@config/prisma/prisma.service';
import { assertHotelAccess, HotelScopedUser } from '@common/utils/hotel-access';
import {
  BOOKING_INCLUDE,
  fromApiPaymentMethod,
  toBookingDTO,
  toNumber,
} from '@modules/bookings/booking.mapper';
import {
  EXPIRING_PAYMENT_STATUSES,
  overlappingBookingsWhere,
  PENDING_HOLD_MINUTES,
} from '@modules/bookings/booking-availability';
import { generatePaymentReference } from '@modules/bookings/confirmation-code';
import { runSerializable } from '@modules/bookings/serializable';
import { CreatePaymentDto, normalizeAngolanPhone } from './dto/create-payment.dto';
import { PaymentProviderRegistry } from './providers/payment-provider.registry';
import { PaymentSettlementService } from './payment-settlement.service';
import { toPaymentDTO } from './payment.mapper';

const PAYABLE: PaymentStatus[] = [PaymentStatus.UNPAID, PaymentStatus.FAILED];

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly registry: PaymentProviderRegistry,
    private readonly settlement: PaymentSettlementService,
  ) {}

  async create(user: HotelScopedUser, dto: CreatePaymentDto) {
    const booking = await this.prisma.booking.findUnique({ where: { id: dto.bookingId } });
    if (!booking) throw new NotFoundException('Reserva não encontrada');
    if (booking.userId !== user.id) {
      throw new ForbiddenException('Você não tem permissão para pagar esta reserva');
    }
    if (booking.paymentStatus === PaymentStatus.PAID)
      throw new ConflictException('Esta reserva já está paga');
    if (booking.paymentStatus === PaymentStatus.PENDING) {
      throw new ConflictException('Já existe um pagamento em curso para esta reserva');
    }
    if (booking.status !== BookingStatus.PENDING || !PAYABLE.includes(booking.paymentStatus)) {
      throw new ConflictException('Esta reserva não pode ser paga');
    }
    if (dto.method === 'mobile-money' && !dto.phoneNumber) {
      throw new BadRequestException('O número de telefone é obrigatório para Mobile Money');
    }

    const method = fromApiPaymentMethod(dto.method);
    const previousStatus = booking.paymentStatus;
    await this.claimBooking(booking);

    const provider = this.registry.active;
    const reference = generatePaymentReference();
    const phoneNumber =
      dto.method === 'mobile-money' ? normalizeAngolanPhone(dto.phoneNumber!) : null;
    const amount = toNumber(booking.totalPrice);

    let result;
    try {
      result = await provider.createPayment({
        reference,
        amount,
        currency: 'AOA',
        method,
        phoneNumber,
        description: `Reserva ${booking.confirmationCode ?? booking.id}`,
      });
    } catch (error) {
      this.logger.error(
        `Provider ${provider.name} failed to create ${reference}: ${(error as Error).message}`,
      );
      await this.prisma.booking.update({
        where: { id: booking.id },
        data: { paymentStatus: previousStatus },
      });
      throw new BadGatewayException('Não foi possível iniciar o pagamento. Tente novamente.');
    }

    const payment = await this.prisma.$transaction(async (tx) => {
      const created = await tx.payment.create({
        data: {
          bookingId: booking.id,
          provider: provider.name,
          method,
          amount,
          currency: 'AOA',
          status: PaymentTransactionStatus.PENDING,
          reference,
          providerReference: result.providerReference,
          phoneNumber,
          checkoutUrl: result.checkoutUrl,
        },
      });
      await tx.booking.update({ where: { id: booking.id }, data: { paymentMethod: method } });
      await this.settlement.applyResult(created.id, result.status, result.failureReason, tx);
      return tx.payment.findUniqueOrThrow({ where: { id: created.id } });
    });

    this.logger.log(`Payment ${payment.reference} (${payment.status}) for booking ${booking.id}`);
    await this.settlement.refundIfBookingCancelled(payment.id);
    return this.response(payment.id);
  }

  async findOne(user: HotelScopedUser, id: number) {
    const payment = await this.prisma.payment.findUnique({
      where: { id },
      include: { booking: true },
    });
    if (!payment) throw new NotFoundException('Pagamento não encontrado');
    if (payment.booking.userId !== user.id) {
      if (user.role !== UserRole.SUPERUSER && user.role !== UserRole.HOTEL_ADMIN) {
        throw new ForbiddenException('Você não tem permissão para ver este pagamento');
      }
      assertHotelAccess(user, payment.booking.hotelId);
    }
    if (payment.status === PaymentTransactionStatus.PENDING) {
      await this.settlement.refreshPending(payment.id);
    }
    return this.response(id);
  }

  async handleWebhook(providerName: string, rawBody: Buffer, signature: string | undefined) {
    if (providerName !== this.registry.activeName) {
      throw new NotFoundException('Fornecedor de pagamento desconhecido');
    }
    const event = this.registry.active.verifyWebhook(rawBody, signature);
    const payment = await this.prisma.payment.findUnique({ where: { reference: event.reference } });
    if (!payment || payment.provider !== providerName) {
      this.logger.warn(`Webhook for unknown payment reference ${event.reference}`);
      return { received: true };
    }
    const applied = await this.settlement.applyResult(
      payment.id,
      event.status,
      event.failureReason,
    );
    if (!applied)
      this.logger.warn(
        `Webhook ${event.status} ignored for ${payment.reference} (${payment.status})`,
      );
    else await this.settlement.refundIfBookingCancelled(payment.id);
    return { received: true };
  }

  /**
   * Atomically moves the booking to paymentStatus PENDING so two payments cannot run at once.
   * If the 30-minute hold of an UNPAID booking expired, availability is checked again first.
   */
  private async claimBooking(booking: {
    id: number;
    roomId: number | null;
    checkIn: Date;
    checkOut: Date;
    createdAt: Date;
    paymentStatus: PaymentStatus;
  }) {
    // UNPAID/FAILED bookings stop holding the room after the hold window: re-check availability.
    const holdExpired =
      EXPIRING_PAYMENT_STATUSES.includes(booking.paymentStatus) &&
      Date.now() - booking.createdAt.getTime() > PENDING_HOLD_MINUTES * 60 * 1000;

    await runSerializable(this.prisma, async (tx) => {
      if (holdExpired && booking.roomId) {
        const room = await tx.room.findUnique({ where: { id: booking.roomId } });
        const overlapping = await tx.booking.count({
          where: overlappingBookingsWhere({
            roomId: booking.roomId,
            checkIn: booking.checkIn,
            checkOut: booking.checkOut,
            excludeBookingId: booking.id,
          }),
        });
        if (!room || overlapping >= room.quantity) {
          throw new ConflictException('Quarto indisponível para as datas escolhidas');
        }
      }
      const claimed = await tx.booking.updateMany({
        where: { id: booking.id, status: BookingStatus.PENDING, paymentStatus: { in: PAYABLE } },
        data: { paymentStatus: PaymentStatus.PENDING },
      });
      if (claimed.count === 0) {
        throw new ConflictException('Já existe um pagamento em curso para esta reserva');
      }
    });
  }

  private async response(paymentId: number) {
    const payment = await this.prisma.payment.findUniqueOrThrow({ where: { id: paymentId } });
    const booking = await this.prisma.booking.findUniqueOrThrow({
      where: { id: payment.bookingId },
      include: BOOKING_INCLUDE,
    });
    return { payment: toPaymentDTO(payment), booking: toBookingDTO(booking) };
  }
}
