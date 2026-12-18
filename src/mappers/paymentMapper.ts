/**
 * Payment Mapper
 * Transforms payment DTOs to domain models
 */

import { PaymentDTO, PaymentResponseDTO, PaymentMethodType, PaymentStatus } from '@/types/dto';
import { BookingDetail, mapBookingDTOToBookingDetail } from './bookingMapper';

export interface Payment {
  id: string;
  bookingId: string;
  reference: string;
  method: PaymentMethodType;
  provider: string;
  amount: number;
  currency: 'AOA';
  status: PaymentStatus;
  checkoutUrl: string | null;
  failureReason: string | null;
  createdAt: string;
}

/** Payment together with the booking it pays (POST /payments, GET /payments/:id) */
export interface PaymentWithBooking {
  payment: Payment;
  booking: BookingDetail;
}

export const mapPaymentDTOToPayment = (dto: PaymentDTO): Payment => ({
  id: String(dto.id),
  bookingId: String(dto.bookingId),
  reference: dto.reference,
  method: dto.method,
  provider: dto.provider,
  amount: dto.amount,
  currency: dto.currency,
  status: dto.status,
  checkoutUrl: dto.checkoutUrl,
  failureReason: dto.failureReason,
  createdAt: dto.createdAt,
});

export const mapPaymentResponseDTO = (dto: PaymentResponseDTO): PaymentWithBooking => ({
  payment: mapPaymentDTOToPayment(dto.payment),
  booking: mapBookingDTOToBookingDetail(dto.booking),
});
