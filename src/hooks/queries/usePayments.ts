/**
 * usePayments Hook
 * React Query hooks for payments (POST /payments, GET /payments/:id polling)
 */

import {
  useMutation,
  useQuery,
  useQueryClient,
  UseMutationOptions,
} from '@tanstack/react-query';
import { getPaymentGateway } from '@/config/dependencies';
import { queryKeys } from '@/config/queryClient';
import { PaymentWithBooking } from '@/mappers';
import { CreatePaymentData } from '@/repositories/PaymentGateway';

/** Poll every 3 s while the payment is PENDING */
export const PAYMENT_POLL_INTERVAL_MS = 3000;
/** Stop polling after ~2 minutes */
export const PAYMENT_POLL_TIMEOUT_MS = 2 * 60 * 1000;

/**
 * Hook to create a payment for a PENDING booking
 */
export const useCreatePayment = (
  options?: UseMutationOptions<PaymentWithBooking, Error, CreatePaymentData>
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreatePaymentData) => getPaymentGateway().createPayment(data),
    onSuccess: (result) => {
      queryClient.setQueryData(queryKeys.payments.detail(result.payment.id), result);
      queryClient.setQueryData(queryKeys.bookings.detail(result.booking.id), result.booking);
    },
    ...options,
  });
};

/**
 * Polls GET /payments/:id every 3 s while the payment is PENDING.
 * Polling stops when the status changes or after `PAYMENT_POLL_TIMEOUT_MS`
 * counted from `startedAt`.
 */
export const usePaymentStatus = (paymentId: string | null, startedAt: number | null) => {
  return useQuery({
    queryKey: queryKeys.payments.detail(paymentId ?? ''),
    queryFn: () => getPaymentGateway().getPayment(paymentId as string),
    enabled: !!paymentId,
    retry: 2,
    refetchInterval: (query) => {
      const status = query.state.data?.payment.status;
      if (status && status !== 'PENDING') return false;
      if (startedAt && Date.now() - startedAt > PAYMENT_POLL_TIMEOUT_MS) return false;
      return PAYMENT_POLL_INTERVAL_MS;
    },
    refetchIntervalInBackground: false,
  });
};
