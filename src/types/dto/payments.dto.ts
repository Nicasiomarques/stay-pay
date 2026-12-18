/**
 * Data Transfer Objects (DTOs) for the Payments API
 * Mirrors docs/contracts/api-v1-contract.md (Payment endpoints).
 * No card number, CVV or expiry is ever sent: cards are paid on the provider checkout.
 */

import { BookingDTO } from './bookings.dto';

export type PaymentMethodType = 'card' | 'mobile-money';
export type PaymentStatus = 'PENDING' | 'SUCCEEDED' | 'FAILED' | 'REFUNDED';

export interface PaymentDTO {
  id: number;
  bookingId: number;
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

/** POST /payments */
export interface CreatePaymentRequestDTO {
  bookingId: number;
  method: PaymentMethodType;
  /** Required for mobile money: +2449XXXXXXXX or 9XXXXXXXX */
  phoneNumber?: string;
}

/** Response of POST /payments and GET /payments/:id */
export interface PaymentResponseDTO {
  payment: PaymentDTO;
  booking: BookingDTO;
}
