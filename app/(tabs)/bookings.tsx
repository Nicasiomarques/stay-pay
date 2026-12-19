import { useState } from 'react';
import { keepPreviousData } from '@tanstack/react-query';
import { View, Text, FlatList, ActivityIndicator, Pressable, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { AuthPrompt, useAuthCheck } from '@/components/ui';
import { BookingListCard } from '@/components/booking';
import { SkeletonBookingCard } from '@/components/skeletons';
import { useBookings } from '@/hooks/queries';
import { getApiErrorMessage } from '@/utils';
import { haptics } from '@/utils/haptics';
import { colors } from '@theme';
import { CalendarX, CloudOff } from 'lucide-react-native';
import { PageContainer, StateMessage, TabPageHeader } from '@/components/layout';

/** Bookings are full-width rows: keep them at a readable width on desktop */
// (style instead of contentContainerClassName so the two never compete for the same prop)
const LIST_STYLE = { width: '100%', maxWidth: 760, alignSelf: 'center', padding: 24, paddingBottom: 112 } as const;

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
        <PageContainer width="reading" gutter={24} style={{ paddingTop: 24 }}>
          <View accessibilityLabel="A carregar reservas" accessible>
            <SkeletonBookingCard />
            <SkeletonBookingCard />
            <SkeletonBookingCard />
          </View>
        </PageContainer>
      );
    }
    if (error) {
      return (
        <StateMessage
          fill
          tone="error"
          icon={CloudOff}
          title="Não foi possível carregar as reservas"
          message={getApiErrorMessage(error, 'Verifique a ligação e tente novamente dentro de instantes.')}
          primaryAction={{ label: 'Tentar novamente', onPress: () => { void refetch(); }, loading: isRefetching }}
          secondaryAction={{ label: 'Explorar alojamentos', onPress: () => router.push('/(tabs)') }}
        />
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
          <StateMessage
            icon={CalendarX}
            title="Nenhuma reserva"
            message={currentFilter.empty}
            primaryAction={{ label: 'Explorar alojamentos', onPress: () => router.push('/(tabs)') }}
            secondaryAction={
              filter !== 'upcoming'
                ? { label: 'Ver próximas reservas', onPress: () => setFilter('upcoming') }
                : undefined
            }
          />
        }
        contentContainerStyle={LIST_STYLE}
        showsVerticalScrollIndicator={false}
      />
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['top']}>
      <TabPageHeader
        title="Minhas Reservas"
        right={
          isPlaceholderData ? (
            <ActivityIndicator size="small" color={colors.primary} accessibilityLabel="A atualizar" />
          ) : undefined
        }
      >
        <View className="flex-row flex-wrap gap-2 mt-3" accessibilityRole="tablist">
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
      </TabPageHeader>
      {renderBody()}
    </SafeAreaView>
  );
}
