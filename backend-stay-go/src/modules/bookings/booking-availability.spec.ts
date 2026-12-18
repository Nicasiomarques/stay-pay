import { BookingStatus, PaymentStatus } from '@generated/prisma/client';
import {
  bookingBlocksRange,
  expiredHoldsWhere,
  isRoomAvailable,
  overlappingBookingsWhere,
  remainingUnits,
} from './booking-availability';

const now = new Date('2027-01-01T12:00:00Z');
const range = { checkIn: new Date('2027-01-10'), checkOut: new Date('2027-01-12') };
const base = {
  status: BookingStatus.CONFIRMED,
  paymentStatus: PaymentStatus.PAID,
  createdAt: new Date('2026-12-20'),
};

describe('availability rules', () => {
  it('detects overlap with half-open ranges (back-to-back stays do not clash)', () => {
    const at = (a: string, b: string) => ({ ...base, checkIn: new Date(a), checkOut: new Date(b) });
    expect(bookingBlocksRange(at('2027-01-09', '2027-01-11'), range, now)).toBe(true);
    expect(bookingBlocksRange(at('2027-01-11', '2027-01-15'), range, now)).toBe(true);
    expect(bookingBlocksRange(at('2027-01-05', '2027-01-20'), range, now)).toBe(true);
    expect(bookingBlocksRange(at('2027-01-08', '2027-01-10'), range, now)).toBe(false);
    expect(bookingBlocksRange(at('2027-01-12', '2027-01-14'), range, now)).toBe(false);
  });

  it('ignores cancelled/completed and expired PENDING+UNPAID holds', () => {
    const b = { ...base, checkIn: range.checkIn, checkOut: range.checkOut };
    expect(bookingBlocksRange({ ...b, status: BookingStatus.CANCELLED }, range, now)).toBe(false);
    expect(bookingBlocksRange({ ...b, status: BookingStatus.COMPLETED }, range, now)).toBe(false);

    const pending = { ...b, status: BookingStatus.PENDING, paymentStatus: PaymentStatus.UNPAID };
    const fresh = new Date(now.getTime() - 10 * 60 * 1000);
    const stale = new Date(now.getTime() - 31 * 60 * 1000);
    expect(bookingBlocksRange({ ...pending, createdAt: fresh }, range, now)).toBe(true);
    expect(bookingBlocksRange({ ...pending, createdAt: stale }, range, now)).toBe(false);
    expect(
      bookingBlocksRange(
        { ...pending, createdAt: stale, paymentStatus: PaymentStatus.PENDING },
        range,
        now,
      ),
    ).toBe(true);
    // A failed payment does not extend the hold
    expect(
      bookingBlocksRange(
        { ...pending, createdAt: stale, paymentStatus: PaymentStatus.FAILED },
        range,
        now,
      ),
    ).toBe(false);
  });

  it('selects expired holds (PENDING, UNPAID/FAILED, older than 30 min)', () => {
    expect(expiredHoldsWhere(now)).toEqual({
      status: BookingStatus.PENDING,
      paymentStatus: { in: [PaymentStatus.UNPAID, PaymentStatus.FAILED] },
      createdAt: { lt: new Date('2027-01-01T11:30:00.000Z') },
    });
  });

  it('builds the matching Prisma where clause', () => {
    const where = overlappingBookingsWhere({ roomId: 7, ...range, now, excludeBookingId: 3 });
    expect(where).toMatchObject({
      roomId: 7,
      id: { not: 3 },
      checkIn: { lt: range.checkOut },
      checkOut: { gt: range.checkIn },
    });
    type PendingBranch = { status: BookingStatus; OR: { createdAt: { gte: Date } }[] };
    const pendingBranch = (where.OR as unknown as PendingBranch[])[1];
    expect(pendingBranch.status).toBe(BookingStatus.PENDING);
    expect(pendingBranch.OR[1].createdAt.gte.toISOString()).toBe('2027-01-01T11:30:00.000Z');
  });

  it('computes remaining units and availability vs capacity', () => {
    expect(remainingUnits(3, 1)).toBe(2);
    expect(remainingUnits(1, 2)).toBe(0);
    expect(isRoomAvailable({ capacity: 2, quantity: 1 }, 0, 2)).toBe(true);
    expect(isRoomAvailable({ capacity: 2, quantity: 1 }, 1, 2)).toBe(false);
    expect(isRoomAvailable({ capacity: 2, quantity: 5 }, 0, 3)).toBe(false);
  });
});
