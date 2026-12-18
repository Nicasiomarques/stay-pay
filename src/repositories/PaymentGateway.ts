/**
 * PaymentGateway
 * Payments API (see docs/contracts/api-v1-contract.md).
 * Card data never goes through our backend: card payments use the provider checkout (`checkoutUrl`).
 */

import { IHttpClient } from '@/lib/httpClient';
import * as DTOs from '@/types/dto';
import { mapPaymentResponseDTO, PaymentWithBooking } from '@/mappers';

export interface CreatePaymentData {
  bookingId: string | number;
  method: DTOs.PaymentMethodType;
  /** Required for mobile money (+2449XXXXXXXX) */
  phoneNumber?: string;
}

export const createPaymentGateway = (httpClient: IHttpClient) => {
  const createPayment = async (data: CreatePaymentData): Promise<PaymentWithBooking> => {
    const body: DTOs.CreatePaymentRequestDTO = {
      bookingId: Number(data.bookingId),
      method: data.method,
      ...(data.method === 'mobile-money' && data.phoneNumber
        ? { phoneNumber: data.phoneNumber }
        : {}),
    };
    const response = await httpClient.post<DTOs.PaymentResponseDTO>('/payments', body);
    return mapPaymentResponseDTO(response.data);
  };

  const getPayment = async (paymentId: string): Promise<PaymentWithBooking> => {
    const response = await httpClient.get<DTOs.PaymentResponseDTO>(`/payments/${paymentId}`);
    return mapPaymentResponseDTO(response.data);
  };

  return {
    createPayment,
    getPayment,
  };
};

export type PaymentGateway = ReturnType<typeof createPaymentGateway>;
