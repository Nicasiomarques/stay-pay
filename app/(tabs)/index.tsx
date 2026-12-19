import { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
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
  CardRail,
} from '@/components/home-screen';
import { PageContainer, StateMessage } from '@/components/layout';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import type { SearchMode } from '@/utils/filters';
import type { Hotel } from '@/types';
import { useRecentlyViewed } from '@/hooks/useRecentlyViewed';
import { SearchModal } from '@/components/search';
import { haptics } from '@/utils/haptics';
import { LoadingText, InlineError } from '@/components/ui';
import { SkeletonHotelCard } from '@/components/skeletons';
import { ArrowRight, Building2 } from 'lucide-react-native';

const CARD_GAP = 16;

export default function HomeScreen() {
  const router = useRouter();
  const { setSearchLocation } = useBooking();
  const [searchModalVisible, setSearchModalVisible] = useState(false);
  const [searchMode, setSearchMode] = useState<SearchMode>('hotels');
  const { isWide } = useBreakpoint();
  
  // Check if user is authenticated
  const isUserAuthenticated = useIsAuthenticated();

  // Fetch data from API - public data (doesn't require auth)
  const {
    data: popularHotels,
    isLoading: isLoadingHotels,
    error: popularError,
    refetch: refetchPopular,
  } = usePopularHotels();
  const {
    data: trendingDestinations,
    isLoading: isLoadingDestinations,
    error: destinationsError,
    refetch: refetchDestinations,
  } = useTrendingDestinations();
  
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
  const { data: offersData } = useOffers({ limit: 10 });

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

  const handleModeChange = (mode: SearchMode) => {
    haptics.light();
    setSearchMode(mode);
  };

  // The search term and mode also go in the URL (?q=&tipo=) so web refresh / back keep them
  const goToSearch = (location: string, mode: SearchMode = 'hotels') => {
    setSearchLocation(location);
    router.push({
      pathname: '/search',
      params: { ...(location ? { q: location } : {}), ...(mode === 'hourly' ? { tipo: 'por-hora' } : {}) },
    });
  };

  const handleSearchFromModal = (selectedLocation: string) => {
    haptics.medium();
    goToSearch(selectedLocation, searchMode);
  };

  const handleDestinationPress = (destination: string) => {
    haptics.light();
    goToSearch(destination);
  };

  // "Ver todos" lists every property, so clear any location left from a previous search
  const handleSeeAll = () => {
    haptics.light();
    goToSearch('');
  };

  const renderCompact = (hotel: Hotel, width: number) => (
    <HotelCardCompact
      id={hotel.id}
      name={hotel.name}
      location={hotel.location}
      image={hotel.image}
      rating={hotel.rating}
      price={hotel.price}
      category={hotel.category === 'pensao' ? 'pensao' : 'hotel'}
      pensaoDetails={hotel.pensaoDetails}
      isFavorite={favoriteHotelIds.has(hotel.id)}
      onFavoritePress={() => toggleFavoriteMutation.mutate({ hotelId: hotel.id, isFavorite: favoriteHotelIds.has(hotel.id) })}
      isAuthenticated={isUserAuthenticated}
      style={{ width }}
    />
  );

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
          onSubmitSearch={(q) => goToSearch(q, searchMode)}
          userName={firstName}
          mode={searchMode}
          onModeChange={handleModeChange}
        />

        <PageContainer>

        {/* Promoções Imperdíveis - Bundle Offers da API */}
        {offersData?.offers && offersData.offers.length > 0 && (
          <View className="mt-6">
            <View className="flex-row items-center justify-between px-5">
              <Text className="text-lg font-bold text-gray-900" accessibilityRole="header">
                Promoções imperdíveis
              </Text>
              <TouchableOpacity
                onPress={() => router.push('/special-offers')}
                className="flex-row items-center gap-1 min-h-[44px] pl-3"
                accessibilityRole="link"
                accessibilityLabel="Ver todas as promoções"
              >
                <Text className="text-sm text-primary font-medium">Ver todas</Text>
                <ArrowRight size={16} color="#0E64D2" />
              </TouchableOpacity>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={isWide}
              contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: isWide ? 8 : 0 }}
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
            <SectionHeader
              title="Estadia por hora"
              onSeeAll={() => {
                haptics.light();
                goToSearch('', 'hourly');
              }}
            />
            <CardRail items={pensoes} keyOf={(h) => h.id} renderItem={renderCompact} />
          </View>
        )}

        {/* Destinos em Alta (cidades com mais alojamentos) */}
        {(isLoadingDestinations || destinationsError || (trendingDestinations?.length ?? 0) > 0) && (
        <View className="mt-6">
          <SectionHeader title="Destinos em alta" onSeeAll={handleSeeAll} />
          {isLoadingDestinations ? (
            <LoadingText />
          ) : destinationsError ? (
            <InlineError error={destinationsError} onRetry={() => refetchDestinations()} />
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={isWide}
              contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: isWide ? 8 : 0 }}
            >
              {trendingDestinations?.map((destination, index) => (
                <DestinationCard
                  key={destination.name}
                  name={destination.name}
                  image={destination.image}
                  hotelsCount={destination.hotelCount}
                  trending={index === 0}
                  onPress={() => handleDestinationPress(destination.name)}
                />
              ))}
            </ScrollView>
          )}
        </View>
        )}

        {/* Perto de si */}
        <View className="mt-6">
          <SectionHeader
            title="Perto de si"
            onSeeAll={!userLocation ? () => requestPermission() : handleSeeAll}
          />
          {!userLocation ? (
            <TouchableOpacity
              onPress={requestPermission}
              className="mx-5 p-4 bg-white rounded-2xl border border-gray-200 items-center"
              accessibilityRole="button"
              accessibilityLabel="Ativar localização para ver hotéis perto de si"
            >
              <Text className="text-gray-500 text-sm text-center">
                Ative a localização para descobrir hotéis perto de si
              </Text>
              <Text className="text-primary text-sm font-medium mt-2">
                Ativar localização
              </Text>
            </TouchableOpacity>
          ) : isLoadingNearby ? (
            <LoadingText />
          ) : (
            <CardRail
              items={(nearbyHotels && nearbyHotels.length > 0 ? nearbyHotels : popularHotels ?? []).slice(0, isWide ? 4 : 6)}
              keyOf={(h) => h.id}
              renderItem={renderCompact}
            />
          )}
        </View>

        {/* Vistos Recentemente */}
        {recentlyViewed.length > 0 && (
          <View className="mt-6">
            <SectionHeader title="Vistos recentemente" showSeeAll={false} />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={isWide}
              contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: isWide ? 8 : 0 }}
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
          <SectionHeader title="Mais populares" onSeeAll={handleSeeAll} />
          {isLoadingHotels ? (
            <ScrollView
              horizontal
              scrollEnabled={false}
              contentContainerStyle={{ paddingHorizontal: 20, gap: CARD_GAP }}
              accessibilityLabel="A carregar alojamentos"
            >
              <SkeletonHotelCard />
              <SkeletonHotelCard />
            </ScrollView>
          ) : popularError ? (
            <InlineError error={popularError} onRetry={() => refetchPopular()} />
          ) : !popularHotels?.length ? (
            <StateMessage
              icon={Building2}
              title="Ainda não há alojamentos disponíveis"
              message="Quando forem publicados alojamentos, aparecem aqui."
              primaryAction={{ label: 'Atualizar', onPress: () => { void refetchPopular(); } }}
            />
          ) : (
            <CardRail items={popularHotels.slice(0, 8)} keyOf={(h) => h.id} renderItem={renderCompact} />
          )}
        </View>
        </PageContainer>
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
