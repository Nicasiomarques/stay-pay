import { useState, useCallback } from 'react';
import { View, Text, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { HotelCardLarge } from '@/components/home';
import { useFavorites, useToggleFavorite } from '@/hooks/queries';
import { AuthPrompt, Button, useAuthCheck } from '@/components/ui';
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

  // Show loading state for favorites
  if (isLoading && !refreshing) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <View className="bg-white px-6 pt-4 pb-4 border-b border-gray-200">
          <Text className="text-[28px] font-bold text-gray-900">Favoritos</Text>
        </View>
        <View className="p-6" accessible accessibilityLabel="A carregar favoritos">
          <SkeletonBookingCard />
          <SkeletonBookingCard />
        </View>
      </SafeAreaView>
    );
  }

  // Show error state
  if (error && !refreshing) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <View className="flex-1 justify-center items-center bg-white">
          <Text className="text-lg font-semibold text-gray-900 mb-2">
            Erro ao carregar favoritos
          </Text>
          <Text className="text-sm text-gray-500 text-center mb-6 px-8">
            {getApiErrorMessage(error, 'Tente novamente dentro de instantes.')}
          </Text>
          <Button onPress={() => refetch()}>Tentar novamente</Button>
        </View>
      </SafeAreaView>
    );
  }

  const favoritesList = favorites || [];

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['top']}>
      <View className="bg-white px-6 pt-4 pb-4 border-b border-gray-200">
        <Text className="text-[28px] font-bold text-gray-900 mb-1" accessibilityRole="header">
          Favoritos
        </Text>
        <Text className="text-sm text-gray-500">
          {favoritesList.length} {favoritesList.length === 1 ? 'hotel' : 'hotéis'}
        </Text>
      </View>

      {favoritesList.length === 0 ? (
        <View className="flex-1 justify-center items-center p-6">
          <Text className="text-lg font-semibold text-gray-900 mb-2">
            Ainda não tem favoritos
          </Text>
          <Text className="text-sm text-gray-500 text-center mb-6">
            Toque no coração de um hotel para o guardar aqui.
          </Text>
          <Button onPress={() => router.push('/(tabs)')}>Explorar hotéis</Button>
        </View>
      ) : (
        <FlatList
          data={favoritesList}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View>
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
          contentContainerClassName="p-6 pb-28"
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
