import { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Share,
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';
import * as Animatable from 'react-native-animatable';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams, usePathname } from 'expo-router';
import {
  Star,
  MapPin,
  Heart,
  Share2,
  ArrowLeft,
  Users,
  Bed,
} from 'lucide-react-native';
import { useBooking } from '@/contexts';
import { useHotel, useFavorites, useToggleFavorite, useHotelReviews, useIsAuthenticated } from '@/hooks/queries';
import { useRecentlyViewed } from '@/hooks/useRecentlyViewed';
import { haptics } from '@/utils/haptics';
import { shadows } from '@/utils/shadows';
import { formatCurrency, formatDate, formatReviewCount } from '@/utils/formatters';
import { showToast } from '@/utils';
import { Button } from '@/components/ui';
import { SkeletonHotelDetail } from '@/components/skeletons/SkeletonHotelDetail';
import { HotelAmenities } from '@/components/hotel/HotelAmenities';
import { PensaoBookingSection } from '@/components/hotel/PensaoBookingSection';

export default function HotelDetailScreen() {
  const router = useRouter();
  const pathname = usePathname();
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    setHotel,
    setSelectedRoom,
    setBookingType,
    setHourlyDuration,
    setStartTime,
  } = useBooking();

  const hotelId = id ? Number(id) : NaN;
  const isValidId = !isNaN(hotelId);

  const { data: hotel, isLoading, error, refetch, isRefetching } = useHotel(hotelId, {
    enabled: isValidId,
  });

  const isAuthenticated = useIsAuthenticated();
  const { data: favorites } = useFavorites({ enabled: isAuthenticated === true && isValidId });
  const toggleFavoriteMutation = useToggleFavorite();
  const { data: reviewsData } = useHotelReviews(hotelId, { limit: 3 }, { enabled: isValidId });
  const { addRecentlyViewed } = useRecentlyViewed();

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const screenWidth = Dimensions.get('window').width;
  const [selectedDuration, setSelectedDuration] = useState<number | null>(null);
  const [selectedDate] = useState<Date>(new Date());
  const [selectedTime, setSelectedTime] = useState<number | null>(null);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const heartRef = useRef<Animatable.View & View>(null);

  const isFavorite = favorites?.some((fav) => fav.hotelId === hotelId) ?? false;
  const isPensao = hotel?.category === 'pensao';
  const hourlyPrices = hotel?.pensaoDetails?.hourlyPrices || [];

  useEffect(() => {
    if (hotel) {
      addRecentlyViewed(hotel);
    }
  }, [hotel, addRecentlyViewed]);

  const handleImageScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const newIndex = Math.round(contentOffsetX / screenWidth);
    const images = hotel?.images || [hotel?.image];
    if (newIndex !== currentImageIndex && newIndex >= 0 && newIndex < images.length) {
      setCurrentImageIndex(newIndex);
    }
  };

  const handleBack = () => {
    haptics.light();
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  };

  if (!isValidId) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-1 justify-center items-center gap-4 px-8">
          <Text className="text-lg font-semibold text-gray-900">Hotel não encontrado</Text>
          <Button variant="outline" onPress={handleBack}>Voltar</Button>
        </View>
      </SafeAreaView>
    );
  }

  const handleFavorite = () => {
    // If not authenticated, redirect to login
    if (!isAuthenticated) {
      showToast.info('Inicie sessão para guardar favoritos');
      router.push({ pathname: '/auth', params: { returnTo: pathname } });
      return;
    }

    haptics.medium();
    heartRef.current?.pulse?.(400);
    toggleFavoriteMutation.mutate({ hotelId, isFavorite });
  };

  const handleShare = async () => {
    haptics.light();
    if (hotel) {
      try {
        await Share.share({
          message: `Veja o ${hotel.name} na StayGo! ${hotel.location}`,
          title: hotel.name,
        });
      } catch {
        // Share sheet dismissed or unavailable: nothing to do
      }
    }
  };

  const handleBookNow = () => {
    haptics.medium();
    if (hotel) {
      setHotel(hotel);
      setSelectedRoom(0);

      if (isPensao && selectedDuration && selectedTime !== null) {
        // Set up hourly booking
        setBookingType('hourly');
        setHourlyDuration(selectedDuration);

        // Create start time from selected date and time
        const startDateTime = new Date(selectedDate);
        startDateTime.setHours(selectedTime, 0, 0, 0);
        setStartTime(startDateTime);

        router.push('/booking-review');
      } else if (!isPensao) {
        // Regular hotel - go to calendar
        setBookingType('nightly');
        router.push('/calendar');
      }
    }
  };

  // Get selected price for pensão
  const getSelectedPrice = () => {
    if (!selectedDuration) return null;
    return hourlyPrices.find((hp) => hp.duration === selectedDuration);
  };

  const selectedPrice = getSelectedPrice();

  // Check if pensão booking is complete
  const isPensaoBookingComplete = isPensao && selectedDuration && selectedTime !== null;

  if (isLoading) {
    return <SkeletonHotelDetail />;
  }

  if (error || !hotel) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-1 justify-center items-center gap-4 px-8">
          <Text className="text-lg font-semibold text-gray-900">
            {(error as { status?: number } | null)?.status === 404 || !error
              ? 'Hotel não encontrado'
              : 'Erro ao carregar o hotel'}
          </Text>
          {error && (error as { status?: number }).status !== 404 ? (
            <Button onPress={() => refetch()} loading={isRefetching}>
              Tentar novamente
            </Button>
          ) : null}
          <Button variant="outline" onPress={handleBack}>Voltar</Button>
        </View>
      </SafeAreaView>
    );
  }

  const images = hotel.images || [hotel.image];
  const totalImages = images.length;
  const pricePerNight = hotel.price;

  // Real room data only (no invented specs)
  const maxGuests = hotel.rooms.reduce((max, room) => Math.max(max, room.capacity), 0);
  const roomTypes = hotel.rooms.length;

  return (
    <View className="flex-1 bg-white">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero Image Carousel */}
        <Animatable.View animation="fadeIn" duration={250} useNativeDriver className="h-96 w-full relative overflow-hidden rounded-b-3xl">
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={handleImageScroll}
            scrollEventThrottle={16}
          >
            {images.map((imageUri, index) => (
              <Image
                key={index}
                source={{ uri: imageUri }}
                style={{ width: screenWidth, height: '100%' }}
                resizeMode="cover"
              />
            ))}
          </ScrollView>

          {/* Image Counter */}
          {totalImages > 1 && (
            <View
              className="absolute bottom-4 right-5 bg-black/50 px-3 py-1.5 rounded-2xl"
              accessibilityLabel={`Imagem ${currentImageIndex + 1} de ${totalImages}`}
            >
              <Text className="text-[13px] font-semibold text-white">
                {currentImageIndex + 1}/{totalImages}
              </Text>
            </View>
          )}

          {/* Floating Header */}
          <SafeAreaView className="absolute top-0 left-0 right-0" edges={['top']}>
            <View className="flex-row justify-between items-center px-5 pt-2">
              {/* Back Button */}
              <TouchableOpacity
                className="w-11 h-11 rounded-full bg-black/40 items-center justify-center"
                onPress={handleBack}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel="Voltar"
              >
                <ArrowLeft size={22} color="#FFFFFF" strokeWidth={2} />
              </TouchableOpacity>

              {/* Right Buttons */}
              <View className="flex-row gap-3">
                <Animatable.View ref={heartRef}>
                  <TouchableOpacity
                    className="w-11 h-11 rounded-full bg-black/40 items-center justify-center"
                    onPress={handleFavorite}
                    activeOpacity={0.8}
                    disabled={toggleFavoriteMutation.isPending}
                    accessibilityRole="button"
                    accessibilityLabel={isFavorite ? 'Remover dos favoritos' : 'Guardar nos favoritos'}
                    accessibilityState={{ selected: isFavorite, busy: toggleFavoriteMutation.isPending }}
                  >
                    <Heart
                      size={22}
                      color="#FFFFFF"
                      fill={isFavorite ? '#FFFFFF' : 'transparent'}
                      strokeWidth={2}
                    />
                  </TouchableOpacity>
                </Animatable.View>
                <TouchableOpacity
                  className="w-11 h-11 rounded-full bg-black/40 items-center justify-center"
                  onPress={handleShare}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  accessibilityLabel="Partilhar"
                >
                  <Share2 size={22} color="#FFFFFF" strokeWidth={2} />
                </TouchableOpacity>
              </View>
            </View>
          </SafeAreaView>
        </Animatable.View>

        {/* Content */}
        <View className="p-5 pb-[120px]">
          {/* Hotel Name */}
          <Text className="text-2xl font-bold text-gray-900 mb-3" accessibilityRole="header">
            {hotel.name}
          </Text>

          {/* Location & Rating Row */}
          <View className="flex-row items-center justify-between gap-3 mb-4">
            <View className="flex-row items-center gap-1 flex-1">
              <MapPin size={16} color="#737373" strokeWidth={2} />
              <Text className="text-sm text-gray-500 flex-1" numberOfLines={1}>{hotel.location}</Text>
            </View>
            {hotel.reviews > 0 ? (
              <View
                className="flex-row items-center gap-1"
                accessible
                accessibilityLabel={`Classificação ${hotel.rating.toFixed(1)} de 5, ${hotel.reviews} avaliações`}
              >
                <Star size={16} color="#F59E0B" fill="#F59E0B" strokeWidth={0} />
                <Text className="text-sm font-semibold text-gray-900">{hotel.rating.toFixed(1)}</Text>
                <Text className="text-sm text-gray-500">{formatReviewCount(hotel.reviews)}</Text>
              </View>
            ) : (
              <Text className="text-sm text-gray-500">Sem avaliações</Text>
            )}
          </View>

          {/* Rooms summary (from real room data) */}
          {roomTypes > 0 && (
            <View className="flex-row items-center py-4 border-t border-b border-gray-200 mb-6">
              <View className="flex-row items-center gap-2">
                <Users size={18} color="#737373" strokeWidth={2} />
                <Text className="text-sm text-gray-500 font-medium">
                  Até {maxGuests} {maxGuests === 1 ? 'hóspede' : 'hóspedes'}
                </Text>
              </View>
              <View className="w-1 h-1 rounded-full bg-gray-300 mx-4" />
              <View className="flex-row items-center gap-2">
                <Bed size={18} color="#737373" strokeWidth={2} />
                <Text className="text-sm text-gray-500 font-medium">
                  {roomTypes} {roomTypes === 1 ? 'tipo de quarto' : 'tipos de quarto'}
                </Text>
              </View>
            </View>
          )}

          <HotelAmenities amenities={hotel.amenities ?? []} />

          {/* Description Section */}
          {!!hotel.description && (
          <View className="mb-6">
            <Text className="text-lg font-semibold text-gray-900 mb-4" accessibilityRole="header">Descrição</Text>
            <Text
              className="text-[15px] text-neutral-600 leading-6"
              numberOfLines={showFullDescription ? undefined : 3}
            >
              {hotel.description}
            </Text>
            {hotel.description.length > 140 && (
              <TouchableOpacity
                onPress={() => setShowFullDescription(!showFullDescription)}
                activeOpacity={0.7}
                className="self-start min-h-[44px] justify-center"
                accessibilityRole="button"
              >
                <Text className="text-[15px] font-semibold text-primary">
                  {showFullDescription ? 'Ler menos' : 'Ler mais'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
          )}

          {/* Pensão Booking Section */}
          {isPensao && hourlyPrices.length > 0 && (
            <PensaoBookingSection
              hourlyPrices={hourlyPrices}
              selectedDuration={selectedDuration}
              selectedTime={selectedTime}
              selectedDate={selectedDate}
              onDurationChange={setSelectedDuration}
              onTimeChange={setSelectedTime}
            />
          )}

          {/* Reviews Section */}
          {reviewsData && reviewsData.reviews.length > 0 && (
            <View className="mb-6">
              <View className="flex-row items-center justify-between mb-4">
                <Text className="text-lg font-semibold text-gray-900">Avaliações</Text>
                <View className="flex-row items-center gap-1">
                  <Star size={16} color="#F59E0B" fill="#F59E0B" strokeWidth={0} />
                  <Text className="text-sm font-semibold text-gray-900">
                    {reviewsData.averageRating.toFixed(1)}
                  </Text>
                  <Text className="text-sm text-gray-500">
                    ({reviewsData.total} avaliações)
                  </Text>
                </View>
              </View>

              {/* Reviews List */}
              <View className="gap-4">
                {reviewsData.reviews.map((review) => (
                  <View key={review.id} className="bg-gray-50 p-4 rounded-xl">
                    <View className="flex-row items-center gap-3 mb-3">
                      <View className="w-10 h-10 rounded-full bg-gray-200 items-center justify-center">
                        <Text className="text-lg font-semibold text-gray-600">
                          {review.author.name.charAt(0).toUpperCase()}
                        </Text>
                      </View>
                      <View className="flex-1">
                        <Text className="text-sm font-semibold text-gray-900">
                          {review.author.name}
                        </Text>
                        <Text className="text-xs text-gray-500">
                          {formatDate(review.date)}
                        </Text>
                      </View>
                      <View className="flex-row items-center gap-1 bg-amber-100 px-2 py-1 rounded-lg">
                        <Star size={12} color="#F59E0B" fill="#F59E0B" strokeWidth={0} />
                        <Text className="text-xs font-semibold text-amber-700">
                          {review.rating}
                        </Text>
                      </View>
                    </View>
                    <Text className="text-sm text-gray-600 leading-5" numberOfLines={3}>
                      {review.comment}
                    </Text>
                  </View>
                ))}
              </View>
              {/* No "see all" button: there is no full reviews screen yet */}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Bottom Bar */}
      <View
        className={`absolute bottom-6 left-4 right-4 flex-row items-center justify-between px-5 py-4 rounded-full ${
          isPensao ? 'bg-purple-900' : 'bg-neutral-900'
        }`}
        style={shadows.hero}
      >
        <View className="flex-1">
          {isPensao ? (
            <>
              <Text className="text-sm text-purple-300">
                {selectedPrice
                  ? `${selectedDuration}h · ${formatCurrency(selectedPrice.price)}`
                  : 'Escolha a duração e a hora'}
              </Text>
              <Text className="text-xl font-bold text-white">
                {selectedPrice ? formatCurrency(selectedPrice.price) : 'A partir de ' + formatCurrency(hourlyPrices[0]?.price || 0)}
              </Text>
            </>
          ) : (
            <>
              <Text className="text-sm text-gray-400">A partir de</Text>
              <Text className="text-xl font-bold text-white">
                {formatCurrency(pricePerNight)}
                <Text className="text-sm font-normal text-gray-400"> /noite</Text>
              </Text>
            </>
          )}
        </View>
        <TouchableOpacity
          className={`px-6 min-h-[44px] justify-center rounded-full ${
            isPensao
              ? isPensaoBookingComplete
                ? 'bg-white'
                : 'bg-white/50'
              : 'bg-white'
          }`}
          onPress={handleBookNow}
          activeOpacity={0.9}
          disabled={isPensao && !isPensaoBookingComplete}
          accessibilityRole="button"
          accessibilityState={{ disabled: !!(isPensao && !isPensaoBookingComplete) }}
        >
          <Text
            className={`text-sm font-bold ${
              isPensao && !isPensaoBookingComplete ? 'text-neutral-500' : 'text-neutral-900'
            }`}
          >
            Reservar
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
