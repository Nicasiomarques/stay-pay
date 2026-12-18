import { useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Lock } from 'lucide-react-native';
import { Button, Card, PhoneInput, ScreenHeader } from '@/components/ui';
import { PaymentMethodSelector, PaymentStatusPanel, PriceBreakdown } from '@/components/payment';
import { useBooking, PaymentMethod } from '@/contexts';
import { useUserProfile, useIsAuthenticated } from '@/hooks/queries';
import { usePaymentFlow } from '@/hooks/usePaymentFlow';
import { estimatePriceBreakdown, formatNightCount, normalizeAngolanPhone, showToast } from '@/utils';
import { haptics } from '@/utils/haptics';
import { colors } from '@theme';

export default function PaymentScreen() {
  const router = useRouter();
  const { booking, setPaymentMethod, getTotalGuests, getNights, getEndTime, isPensaoBooking } =
    useBooking();
  const isAuthenticated = useIsAuthenticated();
  const { data: userProfile } = useUserProfile({ enabled: isAuthenticated === true });
  const flow = usePaymentFlow();

  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>(booking.paymentMethod);
  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState<string | undefined>();

  // Pre-fill the mobile money number with the profile phone
  useEffect(() => {
    // PhoneInput holds only the 9 national digits
    const profilePhone = userProfile?.phone ? normalizeAngolanPhone(userProfile.phone) : null;
    if (!phone && profilePhone) setPhone(profilePhone.slice(4));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userProfile?.phone]);

  const isPensao = isPensaoBooking();
  const hotel = booking.hotel;
  const selectedRoom = hotel?.rooms[booking.selectedRoom];
  const apiMethod = selectedMethod === 'mobile' ? 'mobile-money' : 'card';
  const normalizedPhone = normalizeAngolanPhone(phone);

  // Local estimate until the server returns the real price breakdown
  const estimate = useMemo(() => {
    if (!hotel) return null;
    if (isPensao && booking.hourlyDuration) {
      const option = hotel.pensaoDetails?.hourlyPrices.find(
        (hp) => hp.duration === booking.hourlyDuration
      );
      return {
        pricing: estimatePriceBreakdown(option?.price ?? 0),
        label: `Estadia ${booking.hourlyDuration}h`,
      };
    }
    const nights = getNights();
    return {
      pricing: estimatePriceBreakdown(nights * (selectedRoom?.price ?? 0)),
      label: formatNightCount(nights),
    };
  }, [hotel, isPensao, booking.hourlyDuration, getNights, selectedRoom?.price]);

  // Success → confirmation (replace so "back" doesn't return to the payment form)
  useEffect(() => {
    if (flow.step === 'succeeded' && flow.booking) {
      haptics.success();
      router.replace(`/confirmation?bookingId=${flow.booking.id}`);
    }
  }, [flow.step, flow.booking, router]);

  const handleMethodChange = (method: PaymentMethod) => {
    haptics.light();
    setSelectedMethod(method);
    setPaymentMethod(method);
  };

  const handlePay = () => {
    if (!hotel) return;
    const checkIn = isPensao ? booking.startTime : booking.checkIn;
    if (!checkIn || (!isPensao && !booking.checkOut) || (isPensao && !booking.hourlyDuration)) {
      showToast.warning('Escolha as datas da estadia antes de pagar');
      router.back();
      return;
    }
    if (apiMethod === 'mobile-money' && !normalizedPhone) {
      setPhoneError('Número inválido: 9 dígitos, a começar por 9');
      return;
    }
    setPhoneError(undefined);
    haptics.medium();

    flow.start({
      method: apiMethod,
      phoneNumber: normalizedPhone ?? undefined,
      booking: {
        hotelId: hotel.id,
        roomId: selectedRoom?.id,
        checkIn: checkIn.toISOString(),
        checkOut: isPensao ? getEndTime()?.toISOString() : booking.checkOut?.toISOString(),
        hours: isPensao ? booking.hourlyDuration ?? undefined : undefined,
        guests: getTotalGuests(),
        guestPhone: normalizedPhone ?? userProfile?.phone ?? undefined,
      },
    });
  };

  const handleChangeDates = () => {
    flow.discardBooking();
    if (isPensao && hotel) router.navigate(`/hotel/${hotel.id}`);
    else router.navigate('/calendar');
  };

  if (!hotel || !estimate) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <ScreenHeader title="Pagamento" />
        <View className="flex-1 justify-center items-center p-6 gap-4">
          <Text className="text-base text-gray-500 text-center">
            Não há nenhuma reserva em curso.
          </Text>
          <Button onPress={() => router.replace('/(tabs)')}>Explorar hotéis</Button>
        </View>
      </SafeAreaView>
    );
  }

  if (flow.step !== 'idle' && flow.step !== 'succeeded') {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <PaymentStatusPanel
          step={flow.step}
          method={apiMethod}
          phoneNumber={normalizedPhone}
          errorMessage={flow.errorMessage}
          onRetry={flow.reset}
          onCheckAgain={flow.checkAgain}
          onChangeDates={handleChangeDates}
          onViewBookings={() => router.replace('/(tabs)/bookings')}
        />
      </SafeAreaView>
    );
  }

  const serverPricing = flow.booking?.pricing;

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScreenHeader title="Pagamento" subtitle="Escolha o método de pagamento" />
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <View className="p-6 gap-4">
            <PaymentMethodSelector
              value={selectedMethod}
              onChange={handleMethodChange}
              disabled={flow.isBusy}
            />

            {selectedMethod === 'card' ? (
              <Card className="p-4 flex-row items-start gap-3">
                <Lock size={20} color={colors.primary} />
                <Text className="flex-1 text-sm text-gray-500 leading-5">
                  Os dados do cartão são introduzidos na página segura do processador de
                  pagamentos. A StayGo nunca vê nem guarda o número do seu cartão.
                </Text>
              </Card>
            ) : (
              <Card className="p-4">
                <PhoneInput
                  label="Número de telemóvel (Mobile Money)"
                  value={phone}
                  onChangeText={(digits) => {
                    setPhone(digits);
                    if (phoneError) setPhoneError(undefined);
                  }}
                  error={phoneError}
                  containerStyle={{ marginBottom: 0 }}
                  onSubmitEditing={handlePay}
                />
                <Text className="text-xs text-gray-500 mt-2">
                  Vai receber um pedido de confirmação neste número.
                </Text>
              </Card>
            )}

            <PriceBreakdown
              pricing={serverPricing ?? estimate.pricing}
              subtotalLabel={estimate.label}
              isEstimate={!serverPricing}
            />
          </View>
        </ScrollView>

        <View className="p-6 bg-white border-t border-gray-200">
          <Button size="lg" fullWidth onPress={handlePay} disabled={flow.isBusy} loading={flow.isBusy}>
            {selectedMethod === 'card' ? 'Pagar com cartão' : 'Pagar com Mobile Money'}
          </Button>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
