import { useState, useMemo } from 'react';
import { View, Text, ScrollView, Dimensions, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useBooking, useUserLocation } from '@/contexts';
import {
  usePopularHotels,
  useTrendingDestinations,
  useUserProfile,
  useHotels,
  useOffers,
  useIsAuthenticated,
  useFavorites,
  useToggleFavorite,
  useNearbyHotels,
} from '@/hooks/queries';
import {
  SearchHeader,
  HotelCardCompact,
  DestinationCard,
  RecentlyViewedCard,
  SectionHeader,
  OfferCard,
} from '@/components/home-screen';
import { useRecentlyViewed } from '@/hooks/useRecentlyViewed';
import { SearchModal } from '@/components/search';
import { haptics } from '@/utils/haptics';
import { LoadingText } from '@/components/ui';
import { ArrowRight } from 'lucide-react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_GAP = 16;
const CARD_WIDTH = SCREEN_WIDTH * 0.45;

export default function HomeScreen() {
  const router = useRouter();
  const { setSearchLocation } = useBooking();
  const [searchModalVisible, setSearchModalVisible] = useState(false);
  const [searchMode, setSearchMode] = useState<'hotels' | 'pensoes'>('hotels');
  
  // Check if user is authenticated
  const isUserAuthenticated = useIsAuthenticated();

  // Fetch data from API - public data (doesn't require auth)
  const { data: popularHotels, isLoading: isLoadingHotels } = usePopularHotels();
  const { data: trendingDestinations, isLoading: isLoadingDestinations } = useTrendingDestinations();
  
  // Private data - only fetch when authenticated
  const { data: userProfile } = useUserProfile({ 
    enabled: isUserAuthenticated === true 
  });
  
  // Favorites - single query at screen level instead of per-card
  const { data: favorites } = useFavorites({ 
    enabled: isUserAuthenticated === true 
  });
  const toggleFavoriteMutation = useToggleFavorite();

  // Build a set of favorited hotel IDs for quick lookup
  const favoriteHotelIds = useMemo(() => {
    if (!favorites) return new Set<number>();
    return new Set(favorites.map(fav => fav.hotelId));
  }, [favorites]);
  
  const { recentlyViewed } = useRecentlyViewed();
  const { data: offersData, isLoading: isLoadingOffers } = useOffers({ limit: 10 });

  const { userLocation, requestPermission } = useUserLocation();
  const { data: nearbyHotels, isLoading: isLoadingNearby } = useNearbyHotels(
    userLocation?.latitude ?? null,
    userLocation?.longitude ?? null,
    20
  );

  // Fetch all hotels to filter pensões
  const { data: allHotelsData } = useHotels();
  const allHotels = Array.isArray(allHotelsData) ? allHotelsData : (allHotelsData?.hotels || []);
  const pensoes = allHotels.filter((hotel) => hotel.category === 'pensao');

  // Get first name from profile
  const firstName = userProfile?.name?.split(' ')[0];

  const handleSearchPress = () => {
    haptics.light();
    setSearchModalVisible(true);
  };

  const handleModeChange = (mode: 'hotels' | 'pensoes') => {
    haptics.light();
    setSearchMode(mode);
  };

  const handleSearchFromModal = (selectedLocation: string) => {
    haptics.medium();
    setSearchLocation(selectedLocation);
    router.push('/search');
  };

  const handleDestinationPress = (destination: string) => {
    haptics.light();
    setSearchLocation(destination);
    router.push('/search');
  };

  const handleSeeAll = () => {
    haptics.light();
    router.push('/search');
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['top']}>
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Search Header */}
        <SearchHeader
          onSearchPress={handleSearchPress}
          userName={firstName}
          mode={searchMode}
          onModeChange={handleModeChange}
        />

        {/* Promoções Imperdíveis - Bundle Offers da API */}
        {offersData?.offers && offersData.offers.length > 0 && (
          <View className="mt-6">
            <View className="flex-row items-center justify-between px-5">
              <Text className="text-lg font-bold text-gray-900">
                Promoções Imperdíveis
              </Text>
              <TouchableOpacity
                onPress={() => router.push('/special-offers')}
                className="flex-row items-center gap-1"
              >
                <Text className="text-sm text-[#0E64D2] font-medium">Ver todas</Text>
                <ArrowRight size={16} color="#0E64D2" />
              </TouchableOpacity>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 12 }}
            >
              {offersData.offers.slice(0, 5).map((offer) => (
                <OfferCard
                  key={offer.id}
                  id={offer.id}
                  hotelId={offer.hotelId}
                  title={offer.title}
                  description={offer.description}
                  discountPercent={offer.discountPercent}
                  originalPrice={offer.originalPrice}
                  discountedPrice={offer.discountedPrice}
                  image={offer.image}
                  hotelName={offer.hotelName}
                  hotelLocation={offer.hotelLocation}
                  services={offer.services}
                />
              ))}
            </ScrollView>
          </View>
        )}

        {/* Estadia por Hora (Pensões) */}
        {pensoes.length > 0 && (
          <View className="mt-6">
            <SectionHeader title="Estadia por Hora" onSeeAll={handleSeeAll} />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, gap: CARD_GAP }}
            >
              {pensoes.map((pensao) => (
                <HotelCardCompact
                  key={pensao.id}
                  id={pensao.id}
                  name={pensao.name}
                  location={pensao.location}
                  image={pensao.image}
                  rating={pensao.rating}
                  price={pensao.price}
                  category={pensao.category}
                  pensaoDetails={pensao.pensaoDetails}
                  isFavorite={favoriteHotelIds.has(pensao.id)}
                  onFavoritePress={() => toggleFavoriteMutation.mutate({ hotelId: pensao.id, isFavorite: favoriteHotelIds.has(pensao.id) })}
                  isAuthenticated={isUserAuthenticated}
                  style={{ width: CARD_WIDTH }}
                />
              ))}
            </ScrollView>
          </View>
        )}

        {/* Destinos em Alta */}
        <View className="mt-6">
          <SectionHeader title="Destinos em Alta" onSeeAll={handleSeeAll} />
          {isLoadingDestinations ? (
            <LoadingText />
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20 }}
            >
              {trendingDestinations?.map((destination, index) => (
                <DestinationCard
                  key={destination.id || `${destination.name}-${index}`}
                  name={destination.name}
                  province={destination.province}
                  image={destination.image}
                  hotelsCount={destination.hotelsCount}
                  trending={destination.trending}
                  onPress={() => handleDestinationPress(destination.name)}
                />
              ))}
            </ScrollView>
          )}
        </View>

        {/* Perto de Você */}
        <View className="mt-6">
          <SectionHeader
            title="Perto de Você"
            onSeeAll={!userLocation ? () => requestPermission() : handleSeeAll}
          />
          {!userLocation ? (
            <TouchableOpacity
              onPress={requestPermission}
              className="mx-5 p-4 bg-white rounded-2xl border border-gray-200 items-center"
            >
              <Text className="text-gray-500 text-sm text-center">
                Ative a localização para descobrir hotéis perto de si
              </Text>
              <Text className="text-[#0E64D2] text-sm font-medium mt-2">
                Ativar Localização
              </Text>
            </TouchableOpacity>
          ) : isLoadingNearby ? (
            <LoadingText />
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, gap: CARD_GAP }}
            >
              {(nearbyHotels && nearbyHotels.length > 0
                ? nearbyHotels.slice(0, 6)
                : popularHotels?.slice(0, 6) ?? []
              ).map((hotel) => (
                <HotelCardCompact
                  key={hotel.id}
                  id={hotel.id}
                  name={hotel.name}
                  location={hotel.location}
                  image={hotel.image}
                  rating={hotel.rating}
                  price={hotel.price}
                  isFavorite={favoriteHotelIds.has(hotel.id)}
                  onFavoritePress={() => toggleFavoriteMutation.mutate({ hotelId: hotel.id, isFavorite: favoriteHotelIds.has(hotel.id) })}
                  isAuthenticated={isUserAuthenticated}
                  style={{ width: CARD_WIDTH }}
                />
              ))}
            </ScrollView>
          )}
        </View>

        {/* Vistos Recentemente */}
        {recentlyViewed.length > 0 && (
          <View className="mt-6">
            <SectionHeader title="Vistos Recentemente" showSeeAll={false} />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20 }}
            >
              {recentlyViewed.map((hotel) => (
                <RecentlyViewedCard
                  key={hotel.id}
                  id={hotel.id}
                  name={hotel.name}
                  image={hotel.image}
                  rating={hotel.rating}
                  price={hotel.price}
                />
              ))}
            </ScrollView>
          </View>
        )}

        {/* Mais Populares */}
        <View className="mt-6">
          <SectionHeader title="Mais Populares" onSeeAll={handleSeeAll} />
          {isLoadingHotels ? (
            <LoadingText />
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, gap: CARD_GAP }}
            >
{popularHotels?.slice(0, 8).map((hotel) => (
                <HotelCardCompact
                  key={hotel.id}
                  id={hotel.id}
                  name={hotel.name}
                  location={hotel.location}
                  image={hotel.image}
                  rating={hotel.rating}
                  price={hotel.price}
                  isFavorite={favoriteHotelIds.has(hotel.id)}
                  onFavoritePress={() => toggleFavoriteMutation.mutate({ hotelId: hotel.id, isFavorite: favoriteHotelIds.has(hotel.id) })}
                  isAuthenticated={isUserAuthenticated}
                  style={{ width: CARD_WIDTH }}
                />
              ))}
            </ScrollView>
          )}
        </View>
      </ScrollView>

      {/* Search Modal */}
      <SearchModal
        visible={searchModalVisible}
        onClose={() => setSearchModalVisible(false)}
        initialValue=""
        onSearch={handleSearchFromModal}
      />
    </SafeAreaView>
  );
}
