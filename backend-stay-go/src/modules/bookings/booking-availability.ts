import { BookingStatus, PaymentStatus, Prisma } from '@generated/prisma/client';

/** PENDING bookings that are UNPAID (or whose payment FAILED) stop holding the room after this many minutes. */
export const PENDING_HOLD_MINUTES = 30;

/** Payment states of a PENDING booking whose hold expires (no payment is in flight). */
export const EXPIRING_PAYMENT_STATUSES: PaymentStatus[] = [
  PaymentStatus.UNPAID,
  PaymentStatus.FAILED,
];

export function holdLimitFrom(now: Date = new Date()): Date {
  return new Date(now.getTime() - PENDING_HOLD_MINUTES * 60 * 1000);
}

/** Prisma `where` for PENDING bookings whose hold expired (no payment in flight, older than the hold). */
export function expiredHoldsWhere(now: Date = new Date()): Prisma.BookingWhereInput {
  return {
    status: BookingStatus.PENDING,
    paymentStatus: { in: EXPIRING_PAYMENT_STATUSES },
    createdAt: { lt: holdLimitFrom(now) },
  };
}

/**
 * Prisma `where` for bookings that block a room in [checkIn, checkOut).
 * Overlap = existing.checkIn < new.checkOut AND existing.checkOut > new.checkIn.
 */
export function overlappingBookingsWhere(params: {
  roomId?: number;
  roomIds?: number[];
  checkIn: Date;
  checkOut: Date;
  now?: Date;
  excludeBookingId?: number;
}): Prisma.BookingWhereInput {
  const now = params.now ?? new Date();
  const holdLimit = holdLimitFrom(now);
  return {
    ...(params.roomId !== undefined && { roomId: params.roomId }),
    ...(params.roomIds !== undefined && { roomId: { in: params.roomIds } }),
    ...(params.excludeBookingId !== undefined && { id: { not: params.excludeBookingId } }),
    checkIn: { lt: params.checkOut },
    checkOut: { gt: params.checkIn },
    OR: [
      { status: BookingStatus.CONFIRMED },
      {
        status: BookingStatus.PENDING,
        OR: [
          { paymentStatus: { notIn: EXPIRING_PAYMENT_STATUSES } },
          { createdAt: { gte: holdLimit } },
        ],
      },
    ],
  };
}

/** Units of a room type still free given how many overlapping bookings exist. */
export function remainingUnits(quantity: number, overlapping: number): number {
  return Math.max(0, quantity - overlapping);
}

export function isRoomAvailable(
  room: { capacity: number; quantity: number },
  overlapping: number,
  guests: number,
): boolean {
  return remainingUnits(room.quantity, overlapping) > 0 && guests <= room.capacity;
}

/** In-memory twin of `overlappingBookingsWhere` (used by tests and documentation of the rule). */
export function bookingBlocksRange(
  existing: {
    status: BookingStatus;
    paymentStatus: PaymentStatus;
    checkIn: Date;
    checkOut: Date;
    createdAt: Date;
  },
  range: { checkIn: Date; checkOut: Date },
  now: Date = new Date(),
): boolean {
  const overlaps = existing.checkIn < range.checkOut && existing.checkOut > range.checkIn;
  if (!overlaps) return false;
  if (existing.status === BookingStatus.CONFIRMED) return true;
  if (existing.status !== BookingStatus.PENDING) return false;
  return (
    !EXPIRING_PAYMENT_STATUSES.includes(existing.paymentStatus) ||
    existing.createdAt.getTime() >= holdLimitFrom(now).getTime()
  );
}
