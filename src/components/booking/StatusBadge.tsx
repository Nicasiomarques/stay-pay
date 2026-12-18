/**
 * Booking / payment status badges (Portuguese labels)
 */

import { View, Text } from 'react-native';
import type { BookingStatus, BookingPaymentStatus } from '@/types/booking';
import {
  getBookingStatusColor,
  getBookingStatusLabel,
  getPaymentStatusColor,
  getPaymentStatusLabel,
} from '@/utils/bookingStatus';

function Badge({ label, color, size }: { label: string; color: string; size: 'sm' | 'md' }) {
  return (
    <View
      className={size === 'md' ? 'px-4 py-2 rounded-2xl' : 'px-3 py-1 rounded-xl'}
      style={{ backgroundColor: color + '20' }}
      accessibilityLabel={label}
    >
      <Text className={`${size === 'md' ? 'text-sm' : 'text-xs'} font-semibold`} style={{ color }}>
        {label}
      </Text>
    </View>
  );
}

export function BookingStatusBadge({
  status,
  size = 'sm',
}: {
  status: BookingStatus;
  size?: 'sm' | 'md';
}) {
  return <Badge label={getBookingStatusLabel(status)} color={getBookingStatusColor(status)} size={size} />;
}

export function PaymentStatusBadge({
  status,
  size = 'sm',
}: {
  status: BookingPaymentStatus;
  size?: 'sm' | 'md';
}) {
  return <Badge label={getPaymentStatusLabel(status)} color={getPaymentStatusColor(status)} size={size} />;
}
