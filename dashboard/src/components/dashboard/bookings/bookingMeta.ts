import type { BookingStatus, PaymentMethod, PaymentStatus } from '@/types/api';

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  PENDING: 'Pendente',
  CONFIRMED: 'Confirmada',
  COMPLETED: 'Concluída',
  CANCELLED: 'Cancelada',
};

export const BOOKING_STATUS_STYLES: Record<BookingStatus, string> = {
  PENDING: 'bg-amber-100 text-amber-800',
  CONFIRMED: 'bg-blue-100 text-blue-800',
  COMPLETED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-gray-200 text-gray-700',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  UNPAID: 'Por pagar',
  PENDING: 'Em processamento',
  PAID: 'Pago',
  FAILED: 'Falhou',
  REFUNDED: 'Reembolsado',
};

export const PAYMENT_STATUS_STYLES: Record<PaymentStatus, string> = {
  UNPAID: 'bg-gray-100 text-gray-700',
  PENDING: 'bg-amber-100 text-amber-800',
  PAID: 'bg-green-100 text-green-800',
  FAILED: 'bg-red-100 text-red-800',
  REFUNDED: 'bg-purple-100 text-purple-800',
};

export function paymentMethodLabel(method: PaymentMethod | null): string {
  if (!method) return '—';
  const normalized = method.toLowerCase().replace('_', '-');
  return normalized === 'card' ? 'Cartão' : 'Mobile money';
}

/** Mirrors `validTransitions` in backend bookings.service.ts (PATCH /bookings/:id/status). */
export const BOOKING_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['COMPLETED', 'CANCELLED'],
  COMPLETED: [],
  CANCELLED: [],
};

export const TRANSITION_ACTION_LABELS: Record<BookingStatus, string> = {
  PENDING: 'Marcar como pendente',
  CONFIRMED: 'Confirmar',
  COMPLETED: 'Concluir',
  CANCELLED: 'Cancelar',
};

export const BOOKING_STATUSES: BookingStatus[] = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];
