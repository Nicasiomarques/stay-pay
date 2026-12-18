import { Payment, PaymentTransactionStatus } from '@generated/prisma/client';
import { ApiPaymentMethod, toApiPaymentMethod, toNumber } from '@modules/bookings/booking.mapper';
import { ProviderPaymentSnapshot } from './providers/payment-provider.interface';

export interface PaymentDTO {
  id: number;
  bookingId: number;
  reference: string;
  method: ApiPaymentMethod;
  provider: string;
  amount: number;
  currency: 'AOA';
  status: PaymentTransactionStatus;
  checkoutUrl: string | null;
  failureReason: string | null;
  createdAt: string;
}

export function toPaymentDTO(payment: Payment): PaymentDTO {
  return {
    id: payment.id,
    bookingId: payment.bookingId,
    reference: payment.reference,
    method: toApiPaymentMethod(payment.method)!,
    provider: payment.provider,
    amount: toNumber(payment.amount),
    currency: 'AOA',
    status: payment.status,
    checkoutUrl: payment.checkoutUrl,
    failureReason: payment.failureReason,
    createdAt: payment.createdAt.toISOString(),
  };
}

export function toProviderSnapshot(payment: Payment): ProviderPaymentSnapshot {
  return {
    reference: payment.reference,
    providerReference: payment.providerReference,
    method: payment.method,
    amount: toNumber(payment.amount),
    status: payment.status,
    phoneNumber: payment.phoneNumber,
    createdAt: payment.createdAt,
  };
}
