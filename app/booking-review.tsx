import { View, Text, ScrollView, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Calendar, Users, CreditCard, Clock } from 'lucide-react-native';
import { Button, Card, ScreenHeader } from '@/components/ui';
import { useBooking } from '@/contexts';
import {
  formatCurrency,
  formatDate,
  formatTime,
  formatGuestCount,
  formatNightCount,
  estimatePriceBreakdown,
} from '@/utils';
import { colors } from '@theme';

export default function BookingReviewScreen() {
  const router = useRouter();
  const {
    booking,
    calculateTotal,
    getNights,
    calculateHourlyTotal,
    getEndTime,
    isPensaoBooking,
  } = useBooking();

  if (!booking.hotel) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <ScreenHeader title="Rever reserva" />
        <View className="flex-1 justify-center items-center p-6 gap-3">
          <Text className="text-lg font-semibold text-gray-900">Nenhum hotel selecionado</Text>
          <Text className="text-sm text-gray-500 text-center mb-2">
            Escolha um hotel e as datas da estadia para rever a reserva.
          </Text>
          <Button onPress={() => router.replace('/(tabs)')}>Explorar hotéis</Button>
        </View>
      </SafeAreaView>
    );
  }

  const isPensao = isPensaoBooking();
  const nights = isPensao ? 0 : getNights();
  const selectedRoom = booking.hotel.rooms[booking.selectedRoom];

  // Calculate prices based on booking type
  let subtotal: number;
  let total: number;

  if (isPensao && booking.hourlyDuration) {
    const priceOption = booking.hotel.pensaoDetails?.hourlyPrices.find(
      (hp) => hp.duration === booking.hourlyDuration
    );
    subtotal = priceOption?.price || 0;
    total = calculateHourlyTotal();
  } else {
    subtotal = nights * (selectedRoom?.price ?? 0);
    total = calculateTotal();
  }

  const { serviceFee, tax } = estimatePriceBreakdown(subtotal);

  const formatDateTime = (date: Date | null) => {
    if (!date) return '-';
    return `${formatDate(date, 'long')} às ${formatTime(date)}`;
  };

  const endTime = isPensao ? getEndTime() : null;

  const handleContinue = () => {
    router.push('/payment');
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScreenHeader title="Rever reserva" subtitle="Confirme os detalhes antes de pagar" />
      <ScrollView showsVerticalScrollIndicator={false}>

        <View className="p-6 gap-4">
          {/* Hotel Card */}
          <View>
            <Card className="overflow-hidden p-0">
              <Image
                source={{ uri: booking.hotel.image }}
                className="w-full h-[150px]"
                resizeMode="cover"
              />
              <View className="p-4">
                <Text className="text-xl font-semibold text-gray-900 mb-1">
                  {booking.hotel.name}
                </Text>
                <Text className="text-sm text-gray-500 mb-3">
                  {booking.hotel.location}
                </Text>
                <View
                  className="self-start px-3 py-1.5 rounded-lg"
                  style={{ backgroundColor: colors.primary + '20' }}
                >
                  <Text className="text-xs font-semibold text-primary">
                    {selectedRoom?.type ?? (isPensao ? 'Estadia por hora' : 'Quarto')}
                  </Text>
                </View>
              </View>
            </Card>
          </View>

          {/* Booking Details */}
          <View>
            <Card className="p-4">
              <Text className="text-lg font-semibold text-gray-900 mb-4">
                Detalhes da Reserva
              </Text>

              {isPensao ? (
                /* Hourly booking - show entry/exit times */
                <View className="flex-row mb-4">
                  <View
                    className="w-10 h-10 rounded-full items-center justify-center mr-3"
                    style={{ backgroundColor: colors.primary + '20' }}
                  >
                    <Clock size={20} color={colors.primary} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-xs text-gray-500 mb-1">Horário</Text>
                    <Text className="text-base font-semibold text-gray-900">
                      {formatDateTime(booking.startTime)}
                    </Text>
                    <Text className="text-sm text-gray-500 mt-0.5">
                      até {formatTime(endTime)} ({booking.hourlyDuration}h)
                    </Text>
                  </View>
                </View>
              ) : (
                /* Nightly booking - show check-in/check-out dates */
                <View className="flex-row mb-4">
                  <View
                    className="w-10 h-10 rounded-full items-center justify-center mr-3"
                    style={{ backgroundColor: colors.primary + '20' }}
                  >
                    <Calendar size={20} color={colors.primary} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-xs text-gray-500 mb-1">Datas</Text>
                    <Text className="text-base font-semibold text-gray-900">
                      {formatDate(booking.checkIn, 'long')} - {formatDate(booking.checkOut, 'long')}
                    </Text>
                    <Text className="text-sm text-gray-500 mt-0.5">
                      {formatNightCount(nights)}
                    </Text>
                  </View>
                </View>
              )}

              <View className="flex-row mb-4">
                <View
                  className="w-10 h-10 rounded-full items-center justify-center mr-3"
                  style={{ backgroundColor: colors.primary + '20' }}
                >
                  <Users size={20} color={colors.primary} />
                </View>
                <View className="flex-1">
                  <Text className="text-xs text-gray-500 mb-1">Hóspedes</Text>
                  <Text className="text-base font-semibold text-gray-900">
                    {formatGuestCount(booking.guests)}
                  </Text>
                </View>
              </View>

              <View className="flex-row">
                <View
                  className="w-10 h-10 rounded-full items-center justify-center mr-3"
                  style={{ backgroundColor: colors.primary + '20' }}
                >
                  <CreditCard size={20} color={colors.primary} />
                </View>
                <View className="flex-1">
                  <Text className="text-xs text-gray-500 mb-1">Pagamento</Text>
                  <Text className="text-base font-semibold text-gray-900">
                    {booking.paymentMethod === 'card' ? 'Cartão' : 'Mobile Money'}
                  </Text>
                </View>
              </View>
            </Card>
          </View>

          {/* Price Breakdown */}
          <View>
            <Card className="p-4">
              <Text className="text-lg font-semibold text-gray-900 mb-4">
                Resumo de Preços
              </Text>

              <View className="flex-row justify-between items-center mb-3">
                <Text className="text-sm text-gray-500">
                  {isPensao
                    ? `Estadia ${booking.hourlyDuration}h`
                    : `${formatCurrency(selectedRoom?.price ?? 0)} × ${nights} ${nights === 1 ? 'noite' : 'noites'}`}
                </Text>
                <Text className="text-sm font-semibold text-gray-900">
                  {formatCurrency(subtotal)}
                </Text>
              </View>

              <View className="flex-row justify-between items-center mb-3">
                <Text className="text-sm text-gray-500">Taxa de serviço</Text>
                <Text className="text-sm font-semibold text-gray-900">
                  {formatCurrency(serviceFee)}
                </Text>
              </View>

              <View className="flex-row justify-between items-center mb-3">
                <Text className="text-sm text-gray-500">Impostos (8%)</Text>
                <Text className="text-sm font-semibold text-gray-900">
                  {formatCurrency(tax)}
                </Text>
              </View>

              <View className="h-px bg-gray-200 my-3" />

              <View className="flex-row justify-between items-center">
                <Text className="text-lg font-semibold text-gray-900">Total estimado</Text>
                <Text className="text-xl font-bold text-primary">
                  {formatCurrency(total)}
                </Text>
              </View>
            </Card>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Button */}
      <View className="p-6 bg-white border-t border-gray-200 gap-4">
        <View className="flex-row justify-between items-center">
          <Text className="text-base text-gray-500">Total</Text>
          <Text className="text-2xl font-bold text-primary">
            {formatCurrency(total)}
          </Text>
        </View>
        <Button size="lg" fullWidth onPress={handleContinue}>
          Continuar para pagamento
        </Button>
      </View>
    </SafeAreaView>
  );
}
