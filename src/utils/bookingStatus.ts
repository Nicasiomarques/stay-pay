/**
 * Booking status helpers: Portuguese labels and badge colors
 */

import { colors } from '@/theme/colors';
import type {
  BookingStatus,
  BookingPaymentStatus,
  BookingPaymentMethod,
} from '@/types/booking';

const STATUS_LABELS: Record<BookingStatus, string> = {
  PENDING: 'Pendente',
  CONFIRMED: 'Confirmada',
  COMPLETED: 'Concluída',
  CANCELLED: 'Cancelada',
};

const STATUS_COLORS: Record<BookingStatus, string> = {
  PENDING: colors.status.pending,
  CONFIRMED: colors.status.confirmed,
  COMPLETED: colors.status.completed,
  CANCELLED: colors.status.cancelled,
};

const PAYMENT_STATUS_LABELS: Record<BookingPaymentStatus, string> = {
  UNPAID: 'Por pagar',
  PENDING: 'Pagamento em curso',
  PAID: 'Pago',
  FAILED: 'Pagamento falhou',
  REFUNDED: 'Reembolsado',
};

const PAYMENT_STATUS_COLORS: Record<BookingPaymentStatus, string> = {
  UNPAID: colors.warning,
  PENDING: colors.warning,
  PAID: colors.success,
  FAILED: colors.error,
  REFUNDED: colors.info,
};

export const getBookingStatusLabel = (status: BookingStatus): string =>
  STATUS_LABELS[status] ?? status;

export const getBookingStatusColor = (status: BookingStatus): string =>
  STATUS_COLORS[status] ?? colors.gray500;

export const getPaymentStatusLabel = (status: BookingPaymentStatus): string =>
  PAYMENT_STATUS_LABELS[status] ?? status;

export const getPaymentStatusColor = (status: BookingPaymentStatus): string =>
  PAYMENT_STATUS_COLORS[status] ?? colors.gray500;

export const getPaymentMethodLabel = (method: BookingPaymentMethod | null): string => {
  if (method === 'card') return 'Cartão';
  if (method === 'mobile-money') return 'Mobile Money';
  return 'Não definido';
};
