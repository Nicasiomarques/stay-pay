import { useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Calendar, MapPin, Users, CreditCard, X, Star } from 'lucide-react-native';
import { Button, Card, ConfirmDialog } from '@/components/ui';
import { BookingStatusBadge, PaymentStatusBadge } from '@/components/booking';
import { PriceBreakdown } from '@/components/payment';
import { useBooking, useCancelBooking } from '@/hooks/queries';
import { formatDate, getApiErrorMessage, getPaymentMethodLabel, showToast } from '@/utils';
import { colors } from '@theme';

const CANCEL_REASON_MAX_LENGTH = 500;

function InfoRow({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <View className="flex-row items-center gap-3 mb-4">
      {icon}
      <View className="flex-1">
        <Text className="text-sm text-gray-500 mb-0.5">{label}</Text>
        <Text selectable className="text-base text-gray-900 font-medium">{value}</Text>
      </View>
    </View>
  );
}

export default function BookingDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const bookingId = String(id);

  const { data: booking, isLoading, error, refetch, isRefetching } = useBooking(bookingId);
  const cancelMutation = useCancelBooking();

  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  const handleCancel = async () => {
    try {
      const result = await cancelMutation.mutateAsync({ bookingId, reason: cancelReason });
      setCancelReason('');
      showToast.success(result.message || 'Reserva cancelada com sucesso');
    } catch (err) {
      showToast.error(getApiErrorMessage(err, 'Não foi possível cancelar a reserva'));
    } finally {
      setConfirmCancel(false);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <View className="flex-1 justify-center items-center p-6">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="mt-4 text-base text-gray-500">A carregar reserva...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !booking) {
    const notFound = (error as { status?: number } | null)?.status === 404;
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <View className="flex-1 justify-center items-center p-6 gap-3">
          <Text className="text-lg font-semibold text-gray-900">
            {notFound ? 'Reserva não encontrada' : 'Erro ao carregar reserva'}
          </Text>
          <Text className="text-sm text-gray-500 text-center mb-2">
            {getApiErrorMessage(error, 'Tente novamente dentro de instantes.')}
          </Text>
          {!notFound && (
            <Button onPress={() => refetch()} disabled={isRefetching}>
              {isRefetching ? 'A tentar...' : 'Tentar novamente'}
            </Button>
          )}
          <Button variant="outline" onPress={() => router.back()}>
            Voltar
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="flex-row items-center justify-between bg-white px-4 py-3 border-b border-gray-200">
        <TouchableOpacity
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/bookings'))}
          className="w-11 h-11 items-center justify-center"
          accessibilityRole="button"
          accessibilityLabel="Fechar"
        >
          <X size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text className="text-lg font-semibold text-gray-900">Detalhes da Reserva</Text>
        <View className="w-10" />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="p-6">
          <View className="flex-row justify-center gap-2 mb-6">
            <BookingStatusBadge status={booking.status} size="md" />
            <PaymentStatusBadge status={booking.paymentStatus} size="md" />
          </View>

          <Card className="p-4 mb-4">
            <Text className="text-xl font-bold text-gray-900 mb-2">{booking.hotel}</Text>
            <View className="flex-row items-center gap-2">
              <MapPin size={16} color={colors.gray500} />
              <Text className="text-sm text-gray-500 flex-1">{booking.location}</Text>
            </View>
            {booking.room && (
              <Text className="text-sm text-gray-700 mt-2">Quarto: {booking.room.type}</Text>
            )}
          </Card>

          <Card className="p-4 mb-4">
            <Text className="text-base font-semibold text-gray-900 mb-4">Detalhes da Reserva</Text>
            <InfoRow label="Código da Reserva" value={booking.confirmationCode} />
            <InfoRow
              label="Check-in"
              value={formatDate(booking.checkIn, 'weekday')}
              icon={<Calendar size={16} color={colors.gray500} />}
            />
            <InfoRow
              label="Check-out"
              value={formatDate(booking.checkOut, 'weekday')}
              icon={<Calendar size={16} color={colors.gray500} />}
            />
            <InfoRow
              label="Hóspedes"
              value={`${booking.guests} ${booking.guests === 1 ? 'pessoa' : 'pessoas'}`}
              icon={<Users size={16} color={colors.gray500} />}
            />
            <InfoRow
              label="Método de Pagamento"
              value={getPaymentMethodLabel(booking.paymentMethod)}
              icon={<CreditCard size={16} color={colors.gray500} />}
            />
          </Card>

          <Card className="p-4 mb-4">
            <Text className="text-base font-semibold text-gray-900 mb-4">Informações do Hóspede</Text>
            <InfoRow label="Nome" value={booking.guestDetails.name} />
            <InfoRow label="Email" value={booking.guestDetails.email} />
            {booking.guestDetails.phone ? (
              <InfoRow label="Telemóvel" value={booking.guestDetails.phone} />
            ) : null}
          </Card>

          <View className="mb-4">
            <PriceBreakdown
              pricing={booking.pricing}
              title="Pagamento"
              totalLabel={booking.paymentStatus === 'PAID' ? 'Total pago' : 'Total'}
            />
          </View>

          {booking.status === 'CANCELLED' && (
            <Card className="p-4 mb-4">
              <Text className="text-base font-semibold text-gray-900 mb-4">Cancelamento</Text>
              {booking.cancelledAt ? (
                <InfoRow label="Cancelada em" value={formatDate(booking.cancelledAt, 'weekday')} />
              ) : null}
              <InfoRow label="Motivo" value={booking.cancellationReason || 'Sem motivo indicado'} />
            </Card>
          )}

          {booking.status === 'PENDING' && booking.paymentStatus !== 'PAID' && (
            <Text className="text-sm text-gray-500 text-center mb-4">
              Esta reserva ainda não está paga. Reservas por pagar expiram após 30 minutos.
            </Text>
          )}

          <View className="gap-3 mt-2">
            {booking.canReview && (
              <Button
                variant="outline"
                onPress={() =>
                  router.push(
                    `/review?hotelId=${booking.hotelId}&bookingId=${booking.id}&hotelName=${encodeURIComponent(booking.hotel)}`
                  )
                }
              >
                <View className="flex-row items-center gap-2">
                  <Star size={16} color={colors.primary} fill={colors.primary} />
                  <Text className="text-base font-semibold text-primary">Avaliar hotel</Text>
                </View>
              </Button>
            )}

            {booking.canCancel && (
              <Button
                variant="outline"
                onPress={() => setConfirmCancel(true)}
                className="border-error"
                disabled={cancelMutation.isPending}
              >
                {cancelMutation.isPending ? (
                  <ActivityIndicator size="small" color={colors.error} />
                ) : (
                  <View className="flex-row items-center gap-2">
                    <X size={16} color={colors.error} />
                    <Text className="text-base font-semibold text-red-600">Cancelar reserva</Text>
                  </View>
                )}
              </Button>
            )}
          </View>
        </View>
      </ScrollView>

      <ConfirmDialog
        visible={confirmCancel}
        title="Cancelar reserva"
        message={`Tem a certeza de que pretende cancelar esta reserva? Esta ação não pode ser desfeita.${
          booking.paymentStatus === 'PAID' ? ' O valor pago será reembolsado.' : ''
        }`}
        confirmLabel="Sim, cancelar"
        cancelLabel="Manter reserva"
        destructive
        loading={cancelMutation.isPending}
        onConfirm={handleCancel}
        onCancel={() => setConfirmCancel(false)}
      >
        <Text className="text-sm font-medium text-gray-700 mb-2">Motivo (opcional)</Text>
        <TextInput
          value={cancelReason}
          onChangeText={setCancelReason}
          placeholder="Diga-nos porque está a cancelar"
          placeholderTextColor={colors.gray400}
          multiline
          maxLength={CANCEL_REASON_MAX_LENGTH}
          editable={!cancelMutation.isPending}
          className="min-h-[88px] max-h-40 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-base text-gray-900"
          style={{ textAlignVertical: 'top' }}
          accessibilityLabel="Motivo do cancelamento (opcional)"
        />
        <Text className="text-xs text-gray-400 text-right mt-1">
          {cancelReason.length}/{CANCEL_REASON_MAX_LENGTH}
        </Text>
      </ConfirmDialog>
    </SafeAreaView>
  );
}
