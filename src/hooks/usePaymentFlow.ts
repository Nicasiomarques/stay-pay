/**
 * usePaymentFlow
 * Orchestrates checkout: create booking → create payment → (card) open provider
 * checkout → poll GET /payments/:id until SUCCEEDED / FAILED / timeout.
 *
 * The booking is created once; retries after a failed payment reuse it
 * (the API accepts a new payment while the booking is PENDING and FAILED/UNPAID).
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import * as WebBrowser from 'expo-web-browser';
import {
  useCreateBooking,
  useCreatePayment,
  usePaymentStatus,
  PAYMENT_POLL_TIMEOUT_MS,
} from '@/hooks/queries';
import { BookingDetail, CreateBookingParams } from '@/mappers';
import { getApiErrorMessage, getErrorStatus } from '@/utils/apiError';
import { getBookingGateway } from '@/config/dependencies';

export type PaymentFlowStep =
  | 'idle'
  | 'creating' // creating booking / payment
  | 'checkout' // provider checkout open in the in-app browser
  | 'waiting' // polling (mobile money: user confirms on the phone)
  | 'succeeded'
  | 'failed'
  | 'timeout'
  | 'unavailable'; // 409: room no longer available

export interface StartPaymentInput {
  booking: Omit<CreateBookingParams, 'paymentMethod'>;
  method: 'card' | 'mobile-money';
  phoneNumber?: string;
}

export function usePaymentFlow() {
  const [step, setStep] = useState<PaymentFlowStep>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [booking, setBooking] = useState<BookingDetail | null>(null);
  const [paymentId, setPaymentId] = useState<string | null>(null);
  const [pollStartedAt, setPollStartedAt] = useState<number | null>(null);
  const bookingRef = useRef<BookingDetail | null>(null);

  const createBooking = useCreateBooking();
  const createPayment = useCreatePayment();
  const statusQuery = usePaymentStatus(
    step === 'waiting' ? paymentId : null,
    pollStartedAt
  );

  const fail = useCallback((message: string) => {
    setErrorMessage(message);
    setStep('failed');
  }, []);

  const startPolling = useCallback((id: string) => {
    setPaymentId(id);
    setPollStartedAt(Date.now());
    setStep('waiting');
  }, []);

  const start = useCallback(
    async ({ booking: bookingInput, method, phoneNumber }: StartPaymentInput) => {
      setErrorMessage(null);
      setStep('creating');

      // 1. Booking (reused when retrying a failed payment)
      let current = bookingRef.current;
      if (!current || current.status !== 'PENDING') {
        try {
          const result = await createBooking.mutateAsync({ ...bookingInput, paymentMethod: method });
          current = result.booking;
          bookingRef.current = current;
          setBooking(current);
        } catch (error) {
          if (getErrorStatus(error) === 409) {
            setErrorMessage(getApiErrorMessage(error, 'Quarto indisponível para as datas escolhidas'));
            setStep('unavailable');
            return;
          }
          fail(getApiErrorMessage(error, 'Não foi possível criar a reserva. Tente novamente.'));
          return;
        }
      }

      // 2. Payment
      let payment;
      try {
        const result = await createPayment.mutateAsync({
          bookingId: current.id,
          method,
          phoneNumber,
        });
        payment = result.payment;
        bookingRef.current = result.booking;
        setBooking(result.booking);
      } catch (error) {
        if (getErrorStatus(error) === 409) {
          // The booking changed on the server (paid already, or its 30-min hold expired and it was
          // cancelled): re-read it instead of retrying against a stale booking.
          const fresh = await getBookingGateway()
            .getBookingById(String(current.id))
            .catch(() => null);
          if (fresh?.paymentStatus === 'PAID') {
            bookingRef.current = fresh;
            setBooking(fresh);
            setStep('succeeded');
            return;
          }
          if (fresh?.status === 'CANCELLED') {
            bookingRef.current = null; // next attempt creates a new booking
            setBooking(null);
            fail('A reserva expirou. Tente novamente para criar uma nova reserva.');
            return;
          }
        }
        fail(getApiErrorMessage(error, 'Não foi possível iniciar o pagamento. Tente novamente.'));
        return;
      }

      if (payment.status === 'SUCCEEDED') {
        setStep('succeeded');
        return;
      }
      if (payment.status === 'FAILED') {
        fail(payment.failureReason || 'Pagamento recusado');
        return;
      }

      // 3. Card: pay on the provider's hosted checkout, then confirm by polling
      if (method === 'card' && payment.checkoutUrl) {
        setStep('checkout');
        try {
          await WebBrowser.openBrowserAsync(payment.checkoutUrl);
        } catch {
          // Browser could not open: polling still tells us the final status
        }
      }
      startPolling(payment.id);
    },
    [createBooking, createPayment, fail, startPolling]
  );

  // React to polling results
  // (adjusted during render: each new poll result is applied once while waiting)
  const polled = statusQuery.data;
  const [handledPoll, setHandledPoll] = useState(polled);
  if (step === 'waiting' && polled && polled !== handledPoll) {
    setHandledPoll(polled);
    setBooking(polled.booking);
    if (polled.payment.status === 'SUCCEEDED') setStep('succeeded');
    else if (polled.payment.status === 'FAILED' || polled.payment.status === 'REFUNDED') {
      setErrorMessage(polled.payment.failureReason || 'Pagamento recusado');
      setStep('failed');
    }
  }

  // Keep the ref (read by the async checkout flow) in step with the latest booking
  useEffect(() => {
    bookingRef.current = booking;
  }, [booking]);

  // Stop waiting after ~2 minutes
  useEffect(() => {
    if (step !== 'waiting' || !pollStartedAt) return;
    const remaining = PAYMENT_POLL_TIMEOUT_MS - (Date.now() - pollStartedAt);
    const timer = setTimeout(() => setStep('timeout'), Math.max(0, remaining));
    return () => clearTimeout(timer);
  }, [step, pollStartedAt]);

  /** After a timeout: check the status once more (e.g. the user confirmed late) */
  const checkAgain = useCallback(() => {
    if (paymentId) startPolling(paymentId);
  }, [paymentId, startPolling]);

  /** Back to the form (keeps the created booking for a new payment attempt) */
  const reset = useCallback(() => {
    setErrorMessage(null);
    setPaymentId(null);
    setPollStartedAt(null);
    setStep('idle');
  }, []);

  /** Forget the booking (e.g. after a 409 the user changes dates) */
  const discardBooking = useCallback(() => {
    bookingRef.current = null;
    setBooking(null);
    reset();
  }, [reset]);

  return {
    step,
    errorMessage,
    booking,
    isBusy: step === 'creating' || step === 'checkout' || step === 'waiting',
    start,
    checkAgain,
    reset,
    discardBooking,
  };
}
