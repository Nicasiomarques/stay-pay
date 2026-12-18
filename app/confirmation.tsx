import { useEffect } from 'react';
import { View, Text, ScrollView, ActivityIndicator } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Calendar, MapPin, Users, CreditCard, CheckCircle, Clock } from 'lucide-react-native';
import { Button, Card } from '@/components/ui';
import { PriceBreakdown } from '@/components/payment';
import { useBooking } from '@/contexts';
import { useBooking as useBookingQuery } from '@/hooks/queries';
import {
  formatDate,
  getApiErrorMessage,
  getBookingStatusColor,
  getBookingStatusLabel,
  getPaymentMethodLabel,
} from '@/utils';
import { colors } from '@theme';
import { haptics } from '@/utils/haptics';


const NEXT_STEPS = [
  'Guarde o código da reserva',
  'Chegue ao hotel na data de check-in',
  'Apresente o código da reserva na receção',
];

export default function ConfirmationScreen() {
  const router = useRouter();
  const { bookingId } = useLocalSearchParams<{ bookingId: string }>();
  const { resetBooking } = useBooking();
  const { data: booking, isLoading, error, refetch, isRefetching } = useBookingQuery(bookingId || '');

  const isConfirmed = booking?.status === 'CONFIRMED' || booking?.status === 'COMPLETED';

  useEffect(() => {
    if (isConfirmed) haptics.success();
  }, [isConfirmed]);

  const handleViewBookings = () => {
    resetBooking();
    router.replace('/(tabs)/bookings');
  };

  const handleBackToHome = () => {
    resetBooking();
    router.replace('/(tabs)');
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="mt-4 text-base text-gray-500">A carregar confirmação...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!bookingId || error || !booking) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-1 justify-center items-center px-8 gap-3">
          <Text className="text-lg font-semibold text-gray-900 text-center">
            Não foi possível carregar a reserva
          </Text>
          <Text className="text-sm text-gray-500 text-center mb-4">
            {bookingId
              ? getApiErrorMessage(error, 'Tente novamente dentro de instantes.')
              : 'Reserva não encontrada.'}
          </Text>
          {bookingId ? (
            <Button fullWidth onPress={() => refetch()} disabled={isRefetching}>
              {isRefetching ? 'A tentar...' : 'Tentar novamente'}
            </Button>
          ) : null}
          <Button fullWidth variant="outline" onPress={handleViewBookings}>
            Ver Minhas Reservas
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  const statusColor = getBookingStatusColor(booking.status);

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName="pb-6">
        <Animatable.View animation="bounceIn" duration={600} className="items-center pt-12 pb-6">
          {isConfirmed ? (
            <CheckCircle size={80} color={colors.success} />
          ) : (
            <Clock size={80} color={statusColor} />
          )}
        </Animatable.View>

        <Animatable.View animation="fadeIn" delay={150} duration={300} className="items-center px-6 mb-8">
          <Text className="text-[28px] font-bold text-gray-900 mb-2 text-center">
            {isConfirmed ? 'Reserva Confirmada!' : `Reserva ${getBookingStatusLabel(booking.status)}`}
          </Text>
          <Text className="text-base text-gray-500 text-center">
            {isConfirmed
              ? 'O pagamento foi recebido e a sua reserva está confirmada'
              : 'A reserva fica confirmada assim que o pagamento for recebido'}
          </Text>
        </Animatable.View>

        <View className="px-6 gap-4">
          <Animatable.View animation="fadeIn" delay={150} duration={300}>
            <Card
              className="p-5 items-center"
              style={{ backgroundColor: colors.primary + '10', borderWidth: 1, borderColor: colors.primary + '40' }}
            >
              <Text className="text-sm text-gray-500 mb-2">Código da Reserva</Text>
              <Text selectable className="text-2xl font-bold text-primary tracking-widest">
                {booking.confirmationCode}
              </Text>
            </Card>
          </Animatable.View>

          <Animatable.View animation="fadeIn" delay={150} duration={300}>
            <Card className="p-4">
              <Text className="text-lg font-semibold text-gray-900 mb-4">Detalhes da Reserva</Text>
              <View className="mb-4">
                <Text className="text-xl font-semibold text-gray-900 mb-2">{booking.hotel}</Text>
                {booking.room && (
                  <View className="self-start bg-gray-100 px-3 py-1.5 rounded-lg">
                    <Text className="text-xs font-semibold text-gray-700">{booking.room.type}</Text>
                  </View>
                )}
              </View>
              <View className="gap-4">
                <View className="flex-row items-start gap-3">
                  <MapPin size={20} color={colors.gray500} />
                  <Text className="text-base text-gray-900 flex-1">{booking.location}</Text>
                </View>
                <View className="flex-row items-start gap-3">
                  <Calendar size={20} color={colors.gray500} />
                  <View>
                    <Text className="text-base text-gray-900">{formatDate(booking.checkIn, 'long')}</Text>
                    <Text className="text-sm text-gray-500 mt-0.5">até {formatDate(booking.checkOut, 'long')}</Text>
                  </View>
                </View>
                <View className="flex-row items-start gap-3">
                  <Users size={20} color={colors.gray500} />
                  <Text className="text-base text-gray-900">
                    {booking.guests} {booking.guests === 1 ? 'hóspede' : 'hóspedes'}
                  </Text>
                </View>
                <View className="flex-row items-start gap-3">
                  <CreditCard size={20} color={colors.gray500} />
                  <Text className="text-base text-gray-900">{getPaymentMethodLabel(booking.paymentMethod)}</Text>
                </View>
              </View>
            </Card>
          </Animatable.View>

          <Animatable.View animation="fadeIn" delay={150} duration={300}>
            <PriceBreakdown
              pricing={booking.pricing}
              title="Valores"
              totalLabel={booking.paymentStatus === 'PAID' ? 'Total pago' : 'Total'}
            />
          </Animatable.View>

          <Animatable.View animation="fadeIn" delay={150} duration={300}>
            <Card className="p-4">
              <Text className="text-lg font-semibold text-gray-900 mb-4">Próximos Passos</Text>
              <View className="gap-4">
                {NEXT_STEPS.map((text, index) => (
                  <View key={text} className="flex-row items-start gap-3">
                    <View className="w-7 h-7 rounded-full bg-primary items-center justify-center">
                      <Text className="text-sm font-bold text-white">{index + 1}</Text>
                    </View>
                    <Text className="flex-1 text-sm text-gray-900 leading-5 pt-1">{text}</Text>
                  </View>
                ))}
              </View>
            </Card>
          </Animatable.View>
        </View>
      </ScrollView>

      <View className="p-6 bg-white border-t border-gray-200 gap-3">
        <Button variant="outline" fullWidth onPress={handleViewBookings}>
          Ver Minhas Reservas
        </Button>
        <Button fullWidth onPress={handleBackToHome}>
          Voltar ao Início
        </Button>
      </View>
    </SafeAreaView>
  );
}
