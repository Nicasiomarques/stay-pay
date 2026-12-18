import { Logger } from '@nestjs/common';
import { BookingStatus } from '@generated/prisma/client';
import { PrismaService } from '@config/prisma/prisma.service';
import { BookingExpiryService, EXPIRED_HOLD_REASON } from './booking-expiry.service';
import { expiredHoldsWhere } from './booking-availability';

function setup(updateMany = jest.fn().mockResolvedValue({ count: 0 })) {
  const prisma = { booking: { updateMany } };
  return { service: new BookingExpiryService(prisma as unknown as PrismaService), updateMany };
}

describe('BookingExpiryService', () => {
  const now = new Date('2026-06-10T12:00:00Z');

  it('cancels PENDING bookings whose hold expired', async () => {
    const { service, updateMany } = setup(jest.fn().mockResolvedValue({ count: 2 }));
    await expect(service.expireStaleHolds(now)).resolves.toBe(2);
    expect(updateMany).toHaveBeenCalledWith({
      where: expiredHoldsWhere(now),
      data: {
        status: BookingStatus.CANCELLED,
        cancelledAt: now,
        cancellationReason: EXPIRED_HOLD_REASON,
      },
    });
  });

  it('marks CONFIRMED bookings past check-out as COMPLETED', async () => {
    const { service, updateMany } = setup(jest.fn().mockResolvedValue({ count: 3 }));
    await expect(service.completeFinishedStays(now)).resolves.toBe(3);
    expect(updateMany).toHaveBeenCalledWith({
      where: { status: BookingStatus.CONFIRMED, checkOut: { lt: now } },
      data: { status: BookingStatus.COMPLETED },
    });
  });

  it('sweep runs both transitions and reports the counts', async () => {
    const updateMany = jest
      .fn()
      .mockResolvedValueOnce({ count: 1 })
      .mockResolvedValueOnce({ count: 4 });
    const { service } = setup(updateMany);
    await expect(service.sweep(now)).resolves.toEqual({ expired: 1, completed: 4 });
    expect(updateMany).toHaveBeenCalledTimes(2);
  });

  it('never throws when the database fails', async () => {
    const { service } = setup(jest.fn().mockRejectedValue(new Error('db down')));
    jest
      .spyOn((service as unknown as { logger: Logger }).logger, 'error')
      .mockImplementation(() => undefined);
    await expect(service.sweep(now)).resolves.toEqual({ expired: 0, completed: 0 });
  });
});
