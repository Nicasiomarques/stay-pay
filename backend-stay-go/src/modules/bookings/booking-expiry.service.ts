import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { BookingStatus } from '@generated/prisma/client';
import { PrismaService } from '@config/prisma/prisma.service';
import { expiredHoldsWhere } from './booking-availability';

const SWEEP_INTERVAL_MS = 5 * 60 * 1000;

/**
 * Keeps booking statuses honest over time:
 * - cancels PENDING bookings whose 30-minute hold expired without a payment in flight
 *   (availability already ignores them);
 * - marks CONFIRMED bookings whose check-out has passed as COMPLETED (so guests can review).
 * Runs every 5 minutes (not under NODE_ENV=test) and lazily before booking lists are read.
 */
export const EXPIRED_HOLD_REASON = 'Pagamento não concluído a tempo';

@Injectable()
export class BookingExpiryService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(BookingExpiryService.name);
  private timer?: NodeJS.Timeout;

  constructor(private readonly prisma: PrismaService) {}

  onModuleInit() {
    if (process.env.NODE_ENV === 'test') return;
    this.timer = setInterval(() => void this.sweep(), SWEEP_INTERVAL_MS);
    this.timer.unref();
  }

  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
  }

  /** Runs every status transition driven by time. Never throws. */
  async sweep(now: Date = new Date()): Promise<{ expired: number; completed: number }> {
    const expired = await this.expireStaleHolds(now);
    const completed = await this.completeFinishedStays(now);
    return { expired, completed };
  }

  async expireStaleHolds(now: Date = new Date()): Promise<number> {
    try {
      const { count } = await this.prisma.booking.updateMany({
        where: expiredHoldsWhere(now),
        data: {
          status: BookingStatus.CANCELLED,
          cancelledAt: now,
          cancellationReason: EXPIRED_HOLD_REASON,
        },
      });
      if (count > 0) this.logger.log(`Cancelled ${count} unpaid booking(s) whose hold expired`);
      return count;
    } catch (error) {
      this.logger.error(`Expiring stale holds failed: ${(error as Error).message}`);
      return 0;
    }
  }

  async completeFinishedStays(now: Date = new Date()): Promise<number> {
    try {
      const { count } = await this.prisma.booking.updateMany({
        where: { status: BookingStatus.CONFIRMED, checkOut: { lt: now } },
        data: { status: BookingStatus.COMPLETED },
      });
      if (count > 0) this.logger.log(`Completed ${count} confirmed booking(s) past check-out`);
      return count;
    } catch (error) {
      this.logger.error(`Completing finished stays failed: ${(error as Error).message}`);
      return 0;
    }
  }
}
