import { useState, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, SlidersHorizontal, MapPin } from 'lucide-react-native';

import { useHotels, useSearchHotels, useIsAuthenticated, useFavorites, useToggleFavorite } from '@/hooks/queries';
import { useBooking } from '@/contexts';
import { FilterBottomSheet } from '@/components/filters/FilterBottomSheet';
import { FilterState, DEFAULT_FILTERS } from '@/types/filters';
import { useFilteredHotels } from '@/hooks/useFilteredHotels';
import { HotelCardLarge } from '@/components/home';
import { haptics } from '@/utils/haptics';
import { getApiErrorMessage } from '@/utils';
import { Button, Loading } from '@/components/ui';

export default function SearchScreen() {
  const router = useRouter();
  const { booking } = useBooking();
  const [filterVisible, setFilterVisible] = useState(false);
  const [activeFilters, setActiveFilters] = useState<FilterState | null>(null);

  const isUserAuthenticated = useIsAuthenticated();

  const { data: favorites } = useFavorites({
    enabled: isUserAuthenticated === true
  });
  const toggleFavoriteMutation = useToggleFavorite();

  const favoriteHotelIds = useMemo(() => {
    if (!favorites) return new Set<number>();
    return new Set(favorites.map(fav => fav.hotelId));
  }, [favorites]);

  // Both hooks are always called (rules of hooks); only one is enabled
  const hasLocation = !!booking.searchLocation;
  const searchQuery = useSearchHotels(booking.searchLocation);
  const listQuery = useHotels(undefined, { enabled: !hasLocation });
  const { isLoading, error, refetch, isRefetching } = hasLocation ? searchQuery : listQuery;

  const allHotels = (hasLocation ? searchQuery.data : listQuery.data?.hotels) ?? [];

  // Apply filters to hotels list
  const hotels = useFilteredHotels(allHotels, activeFilters || DEFAULT_FILTERS);

  const handleBack = () => {
    haptics.light();
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  };

  const handleFilterPress = () => {
    haptics.light();
    setFilterVisible(true);
  };

  const handleApplyFilters = (filters: FilterState) => {
    setActiveFilters(filters);
    haptics.medium();
  };

  const activeFilterCount = activeFilters
    ? Object.values(activeFilters).filter((value) => {
        if (Array.isArray(value)) return value.length > 0;
        if (typeof value === 'number') return value > 0;
        if (typeof value === 'string') return value !== null;
        return false;
      }).length
    : 0;

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-100" edges={['top']}>
        <Loading
          message="A procurar hotéis..."
          fullScreen
          color="#0E64D2"
        />
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView className="flex-1 bg-gray-100" edges={['top']}>
        <View className="flex-1 justify-center items-center gap-4">
          <Text className="text-lg font-semibold text-gray-900">Erro ao carregar hotéis</Text>
          <Text className="text-sm text-gray-500 text-center px-8">
            {getApiErrorMessage(error, 'Tente novamente dentro de instantes.')}
          </Text>
          <Button onPress={() => refetch()} loading={isRefetching}>
            Tentar novamente
          </Button>
          <Button variant="outline" onPress={handleBack}>
            Voltar
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-100" edges={['top']}>
      {/* Header */}
      <View className="flex-row items-center px-5 py-4 bg-white border-b border-gray-200">
        <TouchableOpacity
          className="w-11 h-11 items-center justify-center mr-2 -ml-2"
          onPress={handleBack}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
        >
          <ArrowLeft size={24} color="#171717" strokeWidth={2} />
        </TouchableOpacity>

        <View className="flex-1">
          <Text className="text-lg font-semibold text-gray-900 mb-1">
            {booking.searchLocation || 'Todos os alojamentos'}
          </Text>
          <View className="flex-row items-center gap-1">
            <MapPin size={14} color="#737373" strokeWidth={2} />
            <Text className="text-sm text-gray-500">
              {hotels.length} {hotels.length === 1 ? 'resultado encontrado' : 'resultados encontrados'}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          className="w-11 h-11 items-center justify-center bg-gray-100 rounded-xl ml-3"
          onPress={handleFilterPress}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={activeFilterCount > 0 ? `Filtros, ${activeFilterCount} ativos` : 'Filtros'}
        >
          <SlidersHorizontal size={20} color="#171717" strokeWidth={2} />
          {activeFilterCount > 0 && (
            <View className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] rounded-full bg-primary items-center justify-center px-1">
              <Text className="text-[11px] font-semibold text-white">
                {activeFilterCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Results List */}
      <FlatList
        data={hotels}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <HotelCardLarge
            id={item.id}
            name={item.name}
            location={item.location}
            image={item.image}
            rating={item.rating}
            reviews={item.reviews}
            price={item.price}
            isFavorite={favoriteHotelIds.has(item.id)}
            onFavoritePress={() => toggleFavoriteMutation.mutate({ hotelId: item.id, isFavorite: favoriteHotelIds.has(item.id) })}
            isAuthenticated={isUserAuthenticated}
            category={item.category}
            pensaoDetails={item.pensaoDetails}
          />
        )}
        contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View className="items-center py-[60px]">
            <Text className="text-lg font-semibold text-gray-900 mb-2">
              Nenhum hotel encontrado
            </Text>
            <Text className="text-sm text-gray-500 mb-6">
              Tente ajustar a sua pesquisa ou filtros
            </Text>
            {activeFilterCount > 0 && (
              <Button variant="outline" onPress={() => setActiveFilters(null)}>
                Limpar filtros
              </Button>
            )}
          </View>
        }
      />

      {/* Filter Bottom Sheet */}
      <FilterBottomSheet
        visible={filterVisible}
        onClose={() => setFilterVisible(false)}
        initialFilters={activeFilters || undefined}
        onApplyFilters={handleApplyFilters}
        resultsCount={hotels.length}
      />
    </SafeAreaView>
  );
}
