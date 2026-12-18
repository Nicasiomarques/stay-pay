import { Injectable } from '@nestjs/common';
import { BookingStatus, Prisma } from '@generated/prisma/client';
import { PrismaService } from '@config/prisma/prisma.service';
import { BOOKING_INCLUDE, toBookingListItemDTO } from './booking.mapper';
import { BookingExpiryService } from './booking-expiry.service';
import { ListUserBookingsDto, UserBookingFilter } from './dto/list-user-bookings.dto';

/**
 * upcoming  = PENDING|CONFIRMED with checkOut >= now
 * completed = COMPLETED, or CONFIRMED with checkOut < now
 * cancelled = CANCELLED
 */
export function userBookingFilterWhere(
  filter: UserBookingFilter,
  now: Date,
): Prisma.BookingWhereInput {
  switch (filter) {
    case 'upcoming':
      return {
        status: { in: [BookingStatus.PENDING, BookingStatus.CONFIRMED] },
        checkOut: { gte: now },
      };
    case 'completed':
      return {
        OR: [
          { status: BookingStatus.COMPLETED },
          { status: BookingStatus.CONFIRMED, checkOut: { lt: now } },
        ],
      };
    case 'cancelled':
      return { status: BookingStatus.CANCELLED };
  }
}

@Injectable()
export class UserBookingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly expiry: BookingExpiryService,
  ) {}

  async list(userId: number, query: ListUserBookingsDto) {
    await this.expiry.sweep();
    const now = new Date();
    const page = query.page ?? 1;
    const perPage = query.perPage ?? 20;
    const base: Prisma.BookingWhereInput = { userId };
    const where = query.status ? { ...base, ...userBookingFilterWhere(query.status, now) } : base;
    const countFor = (filter: UserBookingFilter) =>
      this.prisma.booking.count({ where: { ...base, ...userBookingFilterWhere(filter, now) } });

    const [bookings, total, upcoming, completed, cancelled] = await Promise.all([
      this.prisma.booking.findMany({
        where,
        include: BOOKING_INCLUDE,
        orderBy: query.status === 'upcoming' ? { checkIn: 'asc' } : { createdAt: 'desc' },
        skip: (page - 1) * perPage,
        take: perPage,
      }),
      this.prisma.booking.count({ where }),
      countFor('upcoming'),
      countFor('completed'),
      countFor('cancelled'),
    ]);

    return {
      bookings: bookings.map((b) => toBookingListItemDTO(b, now)),
      meta: { total, upcoming, completed, cancelled, page, perPage },
    };
  }
}
