import { cn } from '@/lib/utils';
import type { BookingStatus, PaymentStatus } from '@/types/api';
import {
  BOOKING_STATUS_LABELS,
  BOOKING_STATUS_STYLES,
  PAYMENT_STATUS_LABELS,
  PAYMENT_STATUS_STYLES,
} from './bookingMeta';

const base = 'inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium';

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span className={cn(base, BOOKING_STATUS_STYLES[status] ?? 'bg-gray-100 text-gray-700')}>
      {BOOKING_STATUS_LABELS[status] ?? status}
    </span>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <span className={cn(base, PAYMENT_STATUS_STYLES[status] ?? 'bg-gray-100 text-gray-700')}>
      {PAYMENT_STATUS_LABELS[status] ?? status}
    </span>
  );
}
