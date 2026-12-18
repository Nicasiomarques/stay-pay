/**
 * BookingListCard
 * One booking in the "Minhas Reservas" list.
 */

import { View, Text, TouchableOpacity } from 'react-native';
import { Calendar, MapPin, ChevronRight, Star } from 'lucide-react-native';
import { Card, Button } from '@/components/ui';
import { BookingListItem } from '@/mappers';
import { formatCurrency, formatDate } from '@/utils';
import { colors } from '@theme';
import { BookingStatusBadge, PaymentStatusBadge } from './StatusBadge';

interface BookingListCardProps {
  booking: BookingListItem;
  onPress: () => void;
  onReview: () => void;
}


export function BookingListCard({ booking, onPress, onReview }: BookingListCardProps) {
  // Payment status only adds information when it is not the obvious one for the booking status
  const showPaymentBadge = ['PENDING', 'FAILED', 'REFUNDED'].includes(booking.paymentStatus);

  return (
    <Card className="p-4 mb-4">
      <TouchableOpacity
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`Reserva em ${booking.hotel}`}
      >
        <View className="flex-row justify-between items-start mb-3 gap-2">
          <Text className="text-lg font-semibold text-gray-900 flex-1" numberOfLines={2}>
            {booking.hotel}
          </Text>
          <View className="items-end gap-1">
            <BookingStatusBadge status={booking.status} />
            {showPaymentBadge && <PaymentStatusBadge status={booking.paymentStatus} />}
          </View>
        </View>

        <View className="gap-2 mb-3">
          <View className="flex-row items-center gap-2">
            <MapPin size={16} color={colors.gray500} />
            <Text className="text-sm text-gray-500 flex-1" numberOfLines={1}>
              {booking.location}
            </Text>
          </View>
          <View className="flex-row items-center gap-2">
            <Calendar size={16} color={colors.gray500} />
            <Text className="text-sm text-gray-500">
              {formatDate(booking.checkIn, 'numeric')} - {formatDate(booking.checkOut, 'numeric')}
            </Text>
          </View>
        </View>

        <View className="flex-row justify-between items-center pt-3 border-t border-gray-200">
          <View>
            <Text className="text-xs font-semibold text-gray-400">{booking.confirmationCode}</Text>
            <Text className="text-sm font-semibold text-gray-900">{formatCurrency(booking.total)}</Text>
          </View>
          <ChevronRight size={20} color={colors.gray400} />
        </View>
      </TouchableOpacity>

      {booking.canReview && (
        <View className="mt-4 pt-4 border-t border-gray-200">
          <Button size="sm" variant="outline" fullWidth onPress={onReview}>
            <View className="flex-row items-center gap-2">
              <Star size={16} color={colors.primary} fill={colors.primary} />
              <Text className="text-primary font-semibold">Avaliar Hotel</Text>
            </View>
          </Button>
        </View>
      )}
    </Card>
  );
}
