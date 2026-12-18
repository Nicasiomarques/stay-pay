import { BadGatewayException, Injectable, Logger } from '@nestjs/common';
import { BookingStatus, PaymentStatus, PaymentTransactionStatus } from '@generated/prisma/client';
import { PrismaService } from '@config/prisma/prisma.service';
import { Tx } from '@modules/bookings/serializable';
import { PaymentProviderRegistry } from './providers/payment-provider.registry';
import { toProviderSnapshot } from './payment.mapper';

/**
 * Applies provider outcomes to payments and their bookings, and refunds bookings.
 * Shared by the payments flow and booking cancellation.
 */
@Injectable()
export class PaymentSettlementService {
  private readonly logger = new Logger(PaymentSettlementService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly registry: PaymentProviderRegistry,
  ) {}

  /**
   * Moves a PENDING payment to SUCCEEDED/FAILED (idempotent: only the first transition wins)
   * and updates the booking: SUCCEEDED → PAID + CONFIRMED; FAILED → paymentStatus FAILED.
   */
  async applyResult(
    paymentId: number,
    status: PaymentTransactionStatus,
    failureReason: string | null,
    client: Tx | PrismaService = this.prisma,
  ): Promise<boolean> {
    if (status === PaymentTransactionStatus.PENDING) return false;
    const updated = await client.payment.updateMany({
      where: { id: paymentId, status: PaymentTransactionStatus.PENDING },
      data: {
        status,
        failureReason: status === PaymentTransactionStatus.FAILED ? failureReason : null,
      },
    });
    if (updated.count === 0) {
      if (status !== PaymentTransactionStatus.SUCCEEDED) return false;
      // The payment was closed (FAILED "Reserva cancelada") when its booking was cancelled, but the
      // provider charged the customer anyway: record the success so refundIfBookingCancelled() refunds it.
      const reopened = await client.payment.updateMany({
        where: {
          id: paymentId,
          status: PaymentTransactionStatus.FAILED,
          booking: { status: BookingStatus.CANCELLED },
        },
        data: { status: PaymentTransactionStatus.SUCCEEDED, failureReason: null },
      });
      if (reopened.count === 0) return false;
      const late = await client.payment.findUniqueOrThrow({ where: { id: paymentId } });
      this.logger.warn(
        `Payment ${late.reference} succeeded after its booking was cancelled; refund needed`,
      );
      await client.booking.update({
        where: { id: late.bookingId },
        data: { paymentStatus: PaymentStatus.PAID },
      });
      return true;
    }

    const payment = await client.payment.findUniqueOrThrow({ where: { id: paymentId } });
    if (status === PaymentTransactionStatus.SUCCEEDED) {
      const confirmed = await client.booking.updateMany({
        where: { id: payment.bookingId, status: BookingStatus.PENDING },
        data: {
          paymentStatus: PaymentStatus.PAID,
          status: BookingStatus.CONFIRMED,
          paymentMethod: payment.method,
        },
      });
      if (confirmed.count === 0) {
        // Booking cancelled (or expired) meanwhile: record the money; refundIfBookingCancelled() returns it.
        this.logger.warn(
          `Payment ${payment.reference} succeeded for a booking that is no longer PENDING`,
        );
        await client.booking.update({
          where: { id: payment.bookingId },
          data: { paymentStatus: PaymentStatus.PAID },
        });
      }
    } else if (status === PaymentTransactionStatus.FAILED) {
      await client.booking.updateMany({
        where: { id: payment.bookingId, paymentStatus: PaymentStatus.PENDING },
        data: { paymentStatus: PaymentStatus.FAILED },
      });
    }
    return true;
  }

  /** Asks the payment's provider for news about a PENDING payment and applies it. */
  async refreshPending(paymentId: number): Promise<void> {
    const payment = await this.prisma.payment.findUnique({ where: { id: paymentId } });
    if (!payment || payment.status !== PaymentTransactionStatus.PENDING) return;
    const provider = this.registry.get(payment.provider);
    const result = await provider.getStatus(toProviderSnapshot(payment));
    if (result.status !== PaymentTransactionStatus.PENDING) {
      await this.applyResult(payment.id, result.status, result.failureReason);
      await this.refundIfBookingCancelled(payment.id);
    }
  }

  /**
   * A payment that SUCCEEDED for a booking that is CANCELLED (cancelled while the payment was in
   * flight) must give the money back. Call outside any DB transaction (talks to the provider).
   * Idempotent; refund failures are logged and left for manual follow-up (payment stays SUCCEEDED).
   */
  async refundIfBookingCancelled(paymentId: number): Promise<boolean> {
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: { booking: true },
    });
    if (
      !payment ||
      payment.status !== PaymentTransactionStatus.SUCCEEDED ||
      payment.booking.status !== BookingStatus.CANCELLED
    ) {
      return false;
    }
    try {
      await this.registry.get(payment.provider).refund(toProviderSnapshot(payment));
    } catch (error) {
      this.logger.error(
        `Refund of late payment ${payment.reference} failed: ${(error as Error).message}`,
      );
      return false;
    }
    await this.prisma.$transaction([
      this.prisma.payment.updateMany({
        where: { id: payment.id, status: PaymentTransactionStatus.SUCCEEDED },
        data: { status: PaymentTransactionStatus.REFUNDED },
      }),
      this.prisma.booking.update({
        where: { id: payment.bookingId },
        data: { paymentStatus: PaymentStatus.REFUNDED },
      }),
    ]);
    this.logger.log(
      `Refunded payment ${payment.reference} of cancelled booking ${payment.bookingId}`,
    );
    return true;
  }

  /**
   * Refunds every SUCCEEDED payment of a booking through its provider (outside any DB transaction)
   * and returns the ids refunded. Throws 502 if a provider refuses, so the caller does not cancel.
   */
  async refundSucceededPayments(bookingId: number): Promise<number[]> {
    const payments = await this.prisma.payment.findMany({
      where: { bookingId, status: PaymentTransactionStatus.SUCCEEDED },
    });
    for (const payment of payments) {
      try {
        await this.registry.get(payment.provider).refund(toProviderSnapshot(payment));
      } catch (error) {
        this.logger.error(`Refund failed for ${payment.reference}: ${(error as Error).message}`);
        throw new BadGatewayException(
          'Não foi possível processar o reembolso. Tente novamente mais tarde.',
        );
      }
    }
    return payments.map((p) => p.id);
  }

  /** Marks refunded payments and closes any still-pending payment of a cancelled booking. */
  async markCancelled(tx: Tx, bookingId: number, refundedIds: number[]): Promise<void> {
    if (refundedIds.length > 0) {
      await tx.payment.updateMany({
        where: { id: { in: refundedIds } },
        data: { status: PaymentTransactionStatus.REFUNDED },
      });
    }
    await tx.payment.updateMany({
      where: { bookingId, status: PaymentTransactionStatus.PENDING },
      data: { status: PaymentTransactionStatus.FAILED, failureReason: 'Reserva cancelada' },
    });
  }
}
