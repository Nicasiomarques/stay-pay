import { useState } from 'react';
import { keepPreviousData } from '@tanstack/react-query';
import { View, Text, FlatList, ActivityIndicator, Pressable, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Button, AuthPrompt, useAuthCheck } from '@/components/ui';
import { BookingListCard } from '@/components/booking';
import { SkeletonBookingCard } from '@/components/skeletons';
import { useBookings } from '@/hooks/queries';
import { getApiErrorMessage } from '@/utils';
import { haptics } from '@/utils/haptics';
import { colors } from '@theme';

type BookingFilter = 'upcoming' | 'completed' | 'cancelled';

const FILTERS: { id: BookingFilter; label: string; empty: string }[] = [
  { id: 'upcoming', label: 'Próximas', empty: 'Não tem reservas futuras.' },
  { id: 'completed', label: 'Concluídas', empty: 'Ainda não concluiu nenhuma estadia.' },
  { id: 'cancelled', label: 'Canceladas', empty: 'Não tem reservas canceladas.' },
];

function CenteredMessage({ children }: { children: React.ReactNode }) {
  return <View className="flex-1 justify-center items-center p-6 bg-gray-50">{children}</View>;
}

export default function BookingsScreen() {
  const router = useRouter();
  const isAuthenticated = useAuthCheck();
  const [filter, setFilter] = useState<BookingFilter>('upcoming');
  const { data, isLoading, error, refetch, isRefetching, isPlaceholderData } = useBookings(
    { status: filter },
    // Keep the previous list visible while the next filter loads (no full-screen spinner)
    { enabled: isAuthenticated === true, placeholderData: keepPreviousData }
  );

  if (isAuthenticated === null) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <CenteredMessage>
          <ActivityIndicator size="large" color={colors.primary} />
        </CenteredMessage>
      </SafeAreaView>
    );
  }

  if (!isAuthenticated) {
    return <AuthPrompt icon="bookings" onSecondaryAction={() => router.push('/(tabs)')} />;
  }

  const bookings = data?.bookings ?? [];
  const meta = data?.meta;
  const currentFilter = FILTERS.find((f) => f.id === filter) ?? FILTERS[0];

  const renderBody = () => {
    if (isLoading) {
      return (
        <View className="p-6" accessibilityLabel="A carregar reservas" accessible>
          <SkeletonBookingCard />
          <SkeletonBookingCard />
          <SkeletonBookingCard />
        </View>
      );
    }
    if (error) {
      return (
        <CenteredMessage>
          <Text className="text-lg font-semibold text-gray-900 mb-2">Erro ao carregar reservas</Text>
          <Text className="text-sm text-gray-500 text-center mb-6">
            {getApiErrorMessage(error, 'Tente novamente dentro de instantes.')}
          </Text>
          <Button onPress={() => refetch()} disabled={isRefetching}>
            {isRefetching ? 'A tentar...' : 'Tentar novamente'}
          </Button>
        </CenteredMessage>
      );
    }
    return (
      <FlatList
        data={bookings}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <BookingListCard
            booking={item}
            onPress={() => router.push(`/booking/${item.id}`)}
            onReview={() =>
              router.push(
                `/review?hotelId=${item.hotelId}&bookingId=${item.id}&hotelName=${encodeURIComponent(item.hotel)}`
              )
            }
          />
        )}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={() => { void refetch(); }} tintColor={colors.primary} />
        }
        style={isPlaceholderData ? { opacity: 0.5 } : undefined}
        ListEmptyComponent={
          <View className="items-center pt-20 px-6">
            <Text className="text-lg font-semibold text-gray-900 mb-2">Nenhuma reserva</Text>
            <Text className="text-sm text-gray-500 text-center mb-6">{currentFilter.empty}</Text>
            <Button onPress={() => router.push('/(tabs)')}>Explorar hotéis</Button>
          </View>
        }
        contentContainerClassName="p-6 pb-28"
        showsVerticalScrollIndicator={false}
      />
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['top']}>
      <View className="bg-white px-6 pt-4 pb-3 border-b border-gray-200">
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-[28px] font-bold text-gray-900" accessibilityRole="header">
            Minhas Reservas
          </Text>
          {isPlaceholderData && <ActivityIndicator size="small" color={colors.primary} />}
        </View>
        <View className="flex-row gap-2" accessibilityRole="tablist">
          {FILTERS.map((f) => {
            const isActive = f.id === filter;
            const count = meta?.[f.id];
            return (
              <Pressable
                key={f.id}
                accessibilityRole="tab"
                accessibilityState={{ selected: isActive }}
                onPress={() => {
                  haptics.selection();
                  setFilter(f.id);
                }}
                className={`px-4 min-h-[44px] justify-center rounded-full ${isActive ? 'bg-primary' : 'bg-gray-100'}`}
              >
                <Text className={`text-sm font-semibold ${isActive ? 'text-white' : 'text-gray-700'}`}>
                  {f.label}
                  {typeof count === 'number' ? ` (${count})` : ''}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      {renderBody()}
    </SafeAreaView>
  );
}
