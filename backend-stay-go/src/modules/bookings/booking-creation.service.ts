import {
  BadRequestException,
  ConflictException,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus, PaymentStatus, Prisma } from '@generated/prisma/client';
import { PrismaService } from '@config/prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { assertCheckInNotPast, parseDate, quoteStay, StayQuote } from './pricing';
import {
  EXPIRING_PAYMENT_STATUSES,
  holdLimitFrom,
  overlappingBookingsWhere,
} from './booking-availability';

import { generateConfirmationCode } from './confirmation-code';
import { runSerializable, Tx } from './serializable';
import {
  BOOKING_INCLUDE,
  BookingDTO,
  fromApiPaymentMethod,
  toBookingDTO,
  toNumber,
} from './booking.mapper';

/** Max PENDING unpaid bookings (still holding rooms) per user. */
export const MAX_ACTIVE_HOLDS_PER_USER = 3;

/** Units a hotel can host at once for roomless bookings: sum of room quantities, at least 1. */
export function hotelCapacity(roomQuantitySum: number | null | undefined): number {
  return roomQuantitySum && roomQuantitySum > 0 ? roomQuantitySum : 1;
}

export const ROOM_UNAVAILABLE = 'Quarto indisponível para as datas escolhidas';
export const HOURLY_UNAVAILABLE = 'Sem quartos disponíveis para o horário escolhido';
const HOURLY_PAST_TOLERANCE_MS = 15 * 60 * 1000;

interface ValidatedRequest {
  hotelId: number;
  roomId: number | null;
  quote: StayQuote;
  roomQuantity: number | null;
}

@Injectable()
export class BookingCreationService {
  private readonly logger = new Logger(BookingCreationService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(
    userId: number,
    dto: CreateBookingDto,
  ): Promise<{ booking: BookingDTO; message: string }> {
    const validated = await this.validate(dto);
    await this.assertHoldLimit(userId);
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { name: true, email: true, phone: true },
    });
    if (!user) throw new NotFoundException('Utilizador não encontrado');

    const data: Omit<Prisma.BookingUncheckedCreateInput, 'confirmationCode'> = {
      userId,
      hotelId: dto.hotelId,
      roomId: validated.roomId,
      status: BookingStatus.PENDING,
      paymentStatus: PaymentStatus.UNPAID,
      paymentMethod: fromApiPaymentMethod(dto.paymentMethod),
      checkIn: validated.quote.checkIn,
      checkOut: validated.quote.checkOut,
      guests: dto.guests,
      guestName: dto.guestName ?? user.name,
      guestEmail: dto.guestEmail ?? user.email,
      guestPhone: dto.guestPhone ?? user.phone ?? null,
      subtotal: validated.quote.subtotal,
      serviceFee: validated.quote.serviceFee,
      tax: validated.quote.tax,
      totalPrice: validated.quote.total,
    };

    const booking = await this.insertWithUniqueCode((tx, code) =>
      this.reserve(tx, validated, { ...data, confirmationCode: code }),
    );
    this.logger.log(`Booking ${booking.confirmationCode} created by user ${userId}`);
    return { booking: toBookingDTO(booking), message: 'Reserva criada com sucesso' };
  }

  /**
   * Unpaid bookings hold rooms for 30 minutes; cap how many one account can hold at once so a
   * single user cannot block a hotel's inventory.
   */
  private async assertHoldLimit(userId: number, now: Date = new Date()) {
    const activeHolds = await this.prisma.booking.count({
      where: {
        userId,
        status: BookingStatus.PENDING,
        paymentStatus: { in: EXPIRING_PAYMENT_STATUSES },
        createdAt: { gte: holdLimitFrom(now) },
      },
    });
    if (activeHolds >= MAX_ACTIVE_HOLDS_PER_USER) {
      throw new HttpException(
        'Tem demasiadas reservas por pagar. Conclua ou cancele uma antes de criar outra.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }

  /** Checks hotel, room, dates and guests, and computes the server-side price. */
  async validate(dto: CreateBookingDto, now: Date = new Date()): Promise<ValidatedRequest> {
    const hotel = await this.prisma.hotel.findUnique({
      where: { id: dto.hotelId },
      select: { id: true, pensaoHourlyPrices: { select: { duration: true, price: true } } },
    });
    if (!hotel) throw new NotFoundException('Hotel não encontrado');

    const hourly = dto.hours !== undefined && dto.hours !== null;
    const checkIn = parseDate(dto.checkIn, 'checkIn');
    assertCheckInNotPast(checkIn, now);
    if (hourly && checkIn.getTime() < now.getTime() - HOURLY_PAST_TOLERANCE_MS) {
      throw new BadRequestException('A hora de entrada não pode estar no passado');
    }

    let room: {
      id: number;
      hotelId: number;
      price: Prisma.Decimal;
      capacity: number;
      quantity: number;
    } | null = null;
    if (dto.roomId) {
      room = await this.prisma.room.findUnique({ where: { id: dto.roomId } });
      if (!room || room.hotelId !== dto.hotelId) {
        throw new BadRequestException('O quarto selecionado não pertence a este hotel');
      }
      if (dto.guests > room.capacity) {
        throw new BadRequestException(`Este quarto aceita no máximo ${room.capacity} hóspede(s)`);
      }
    } else if (!hourly) {
      throw new BadRequestException('Selecione um quarto');
    }

    const quote = quoteStay({
      checkIn,
      checkOut: dto.checkOut ? parseDate(dto.checkOut, 'checkOut') : undefined,
      hours: hourly ? dto.hours : undefined,
      nightlyPrice: room ? toNumber(room.price) : undefined,
      hourlyPrices: hotel.pensaoHourlyPrices.map((p) => ({
        duration: p.duration,
        price: toNumber(p.price),
      })),
    });

    return {
      hotelId: hotel.id,
      roomId: room?.id ?? null,
      quote,
      roomQuantity: room?.quantity ?? null,
    };
  }

  private async reserve(
    tx: Tx,
    validated: ValidatedRequest,
    data: Prisma.BookingUncheckedCreateInput,
  ) {
    if (validated.roomId !== null) {
      // Re-read quantity inside the transaction so a concurrent room edit is respected.
      const room = await tx.room.findUnique({
        where: { id: validated.roomId },
        select: { quantity: true },
      });
      const overlapping = await tx.booking.count({
        where: overlappingBookingsWhere({
          roomId: validated.roomId,
          checkIn: validated.quote.checkIn,
          checkOut: validated.quote.checkOut,
        }),
      });
      if (!room || overlapping >= room.quantity) {
        throw new ConflictException(ROOM_UNAVAILABLE);
      }
    } else {
      await this.assertHotelCapacity(tx, validated);
    }
    return tx.booking.create({ data, include: BOOKING_INCLUDE });
  }

  /**
   * Roomless bookings (pensão hourly stays, the only kind allowed without a room): the hotel's
   * overlapping bookings (any room or none) must stay below its capacity = sum of its rooms'
   * `quantity`, or 1 when it has no rooms.
   */
  private async assertHotelCapacity(tx: Tx, validated: ValidatedRequest) {
    const rooms = await tx.room.aggregate({
      where: { hotelId: validated.hotelId },
      _sum: { quantity: true },
    });
    const capacity = hotelCapacity(rooms._sum.quantity);
    const overlapping = await tx.booking.count({
      where: {
        hotelId: validated.hotelId,
        ...overlappingBookingsWhere({
          checkIn: validated.quote.checkIn,
          checkOut: validated.quote.checkOut,
        }),
      },
    });
    if (overlapping >= capacity) {
      throw new ConflictException(HOURLY_UNAVAILABLE);
    }
  }

  /** Runs the serializable reservation, regenerating the confirmation code on a (rare) collision. */
  private async insertWithUniqueCode<T>(
    fn: (tx: Tx, code: string) => Promise<T>,
    attempts = 3,
  ): Promise<T> {
    for (let i = 0; ; i++) {
      const code = generateConfirmationCode();
      try {
        return await runSerializable(this.prisma, (tx) => fn(tx, code));
      } catch (error) {
        const isCodeClash =
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === 'P2002' &&
          // Prisma 7 driver adapters report the violated index under meta.driverAdapterError
          // instead of meta.target, so match the column name anywhere in meta.
          JSON.stringify(error.meta ?? {}).includes('confirmation_code');
        if (isCodeClash && i < attempts - 1) continue;
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
          throw new ConflictException(ROOM_UNAVAILABLE);
        }
        throw error;
      }
    }
  }
}
