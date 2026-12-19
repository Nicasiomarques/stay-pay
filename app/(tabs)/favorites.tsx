import { useState, useCallback } from 'react';
import { View, Text, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { HotelCardLarge } from '@/components/home';
import { useFavorites, useToggleFavorite } from '@/hooks/queries';
import { AuthPrompt, useAuthCheck } from '@/components/ui';
import { PageContainer, StateMessage, TabPageHeader } from '@/components/layout';
import { useBreakpoint, CONTENT_MAX_WIDTH } from '@/hooks/useBreakpoint';
import { Heart, CloudOff } from 'lucide-react-native';
import { SkeletonBookingCard } from '@/components/skeletons';
import { colors } from '@theme';
import { haptics } from '@/utils/haptics';
import { getApiErrorMessage } from '@/utils';

export default function FavoritesScreen() {
  const router = useRouter();
  const isAuthenticated = useAuthCheck();
  const [refreshing, setRefreshing] = useState(false);
  
  const { data: favorites, isLoading, error, refetch } = useFavorites({ 
    enabled: isAuthenticated === true 
  });
  const toggleFavoriteMutation = useToggleFavorite();
  const { isDesktop, isTablet } = useBreakpoint();
  // Grid on wide screens so cards keep a sensible size instead of stretching edge to edge
  const columns = isDesktop ? 3 : isTablet ? 2 : 1;

  const handleRemoveFavorite = (hotelId: number) => {
    haptics.medium();
    toggleFavoriteMutation.mutate({ hotelId, isFavorite: true });
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  // Show loading while checking auth
  if (isAuthenticated === null) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <View className="flex-1 justify-center items-center bg-white">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="mt-4 text-base text-gray-500">A carregar...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Show auth prompt if not authenticated
  if (!isAuthenticated) {
    return (
      <AuthPrompt
        icon="favorites"
        onSecondaryAction={() => router.push('/(tabs)')}
      />
    );
  }

  const subtitle = favorites ? `${favorites.length} ${favorites.length === 1 ? 'alojamento' : 'alojamentos'}` : undefined;

  // Show loading state for favorites
  if (isLoading && !refreshing) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50" edges={['top']}>
        <TabPageHeader title="Favoritos" />
        <PageContainer width="reading" gutter={24} style={{ paddingTop: 24 }}>
          <View accessible accessibilityLabel="A carregar favoritos">
            <SkeletonBookingCard />
            <SkeletonBookingCard />
          </View>
        </PageContainer>
      </SafeAreaView>
    );
  }

  // Show error state
  if (error && !refreshing) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50" edges={['top']}>
        <TabPageHeader title="Favoritos" />
        <StateMessage
          fill
          tone="error"
          icon={CloudOff}
          title="Não foi possível carregar os favoritos"
          message={getApiErrorMessage(error, 'Verifique a ligação e tente novamente dentro de instantes.')}
          primaryAction={{ label: 'Tentar novamente', onPress: () => { void refetch(); } }}
          secondaryAction={{ label: 'Explorar alojamentos', onPress: () => router.push('/(tabs)') }}
        />
      </SafeAreaView>
    );
  }

  const favoritesList = favorites || [];

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['top']}>
      <TabPageHeader title="Favoritos" subtitle={subtitle} />

      {favoritesList.length === 0 ? (
        <StateMessage
          fill
          icon={Heart}
          title="Ainda não tem favoritos"
          message="Toque no coração de um alojamento para o guardar aqui e comparar mais tarde."
          primaryAction={{ label: 'Explorar alojamentos', onPress: () => router.push('/(tabs)') }}
        />
      ) : (
        <FlatList
          key={`cols-${columns}`}
          numColumns={columns}
          columnWrapperStyle={columns > 1 ? { gap: 16 } : undefined}
          data={favoritesList}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={{ flex: 1 / columns }}>
              <HotelCardLarge
                id={item.hotel.id}
                image={item.hotel.image}
                name={item.hotel.name}
                location={item.hotel.location}
                rating={item.hotel.rating}
                reviews={item.hotel.reviews}
                price={item.hotel.price}
                isFavorite={true}
                onFavoritePress={() => handleRemoveFavorite(item.hotel.id)}
                isAuthenticated={true}
              />
            </View>
          )}
          contentContainerStyle={{ width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center', padding: 24, paddingBottom: 112 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
        />
      )}
    </SafeAreaView>
  );
}
