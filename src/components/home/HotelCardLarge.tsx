import React, { useRef, memo } from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { MapPin, Users, Clock } from 'lucide-react-native';
import { haptics } from '@/utils/haptics';
import { shadows } from '@/utils/shadows';
import { useRouter, usePathname } from 'expo-router';
import { showToast } from '@/utils/toast';
import { StarRating, FavoriteButton } from '@/components/ui';
import { formatCurrency, formatReviewCount } from '@/utils/formatters';
import { PensaoDetails } from '@/types/hotel';

interface HotelCardLargeProps {
  id: number;
  name: string;
  location: string;
  image: string;
  rating: number;
  reviews: number;
  price: number;
  /** Real amenities of the property (first ones are shown). Omitted → row hidden. */
  amenities?: string[];
  /** Largest room capacity, when known. Omitted → not shown (never a made-up default). */
  maxGuests?: number;
  isFavorite?: boolean;
  onFavoritePress?: () => void;
  /** Hotel category (e.g. hotel, pensao, luxury, resort) */
  category?: string;
  /** Pensão details for hourly pricing */
  pensaoDetails?: PensaoDetails;
  /** Whether user is authenticated - required for favorite functionality */
  isAuthenticated?: boolean | null;
}

export const HotelCardLarge = memo(function HotelCardLarge({
  id,
  name,
  location,
  image,
  rating,
  reviews,
  price,
  amenities,
  maxGuests,
  isFavorite = false,
  onFavoritePress,
  category,
  pensaoDetails,
  isAuthenticated = false,
}: HotelCardLargeProps) {
  const router = useRouter();
  const pathname = usePathname();
  const cardRef = useRef<any>(null);

  const isPensao = category === 'pensao';

  const getMinHourlyPrice = () => {
    if (!pensaoDetails?.hourlyPrices || pensaoDetails.hourlyPrices.length === 0) {
      return { price: price, duration: 1 };
    }
    const minPrice = pensaoDetails.hourlyPrices.reduce((min, current) =>
      current.price < min.price ? current : min
    );
    return minPrice;
  };

  const minHourlyPrice = isPensao ? getMinHourlyPrice() : null;

  const handlePress = () => {
    haptics.light();
    cardRef.current?.pulse?.(200);
    router.push(`/hotel/${id}`);
  };

  const handlePressIn = () => {
    cardRef.current?.animate?.({ 0: { scale: 1 }, 1: { scale: 0.97 } }, 100);
  };

  const handlePressOut = () => {
    cardRef.current?.animate?.({ 0: { scale: 0.97 }, 1: { scale: 1 } }, 100);
  };

  const handleFavorite = () => {
    if (!isAuthenticated) {
      showToast.info('Inicie sessão para guardar favoritos');
      router.push({ pathname: '/auth', params: { returnTo: pathname } });
      return;
    }

    haptics.medium();
    onFavoritePress?.();
  };

  return (
    <Animatable.View ref={cardRef}>
      <TouchableOpacity
        className="bg-white rounded-2xl overflow-hidden mb-4"
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        activeOpacity={1}
        style={shadows.card}
        accessibilityRole="button"
        accessibilityLabel={`${name}, ${location}, ${isPensao && minHourlyPrice ? `${formatCurrency(minHourlyPrice.price)} por ${minHourlyPrice.duration} horas` : `${formatCurrency(price)} por noite`}`}
      >
        {/* Image */}
        <View className="w-full h-[200px] relative">
          <Image
            source={{ uri: image }}
            className="w-full h-full rounded-br-xl rounded-bl-xl"
            resizeMode="cover"
          />

          {/* Pensão Badge */}
          {isPensao && (
            <View className="absolute top-3 left-3 flex-row items-center bg-purple-600 px-3 py-1.5 rounded-full">
              <Clock size={14} color="#fff" strokeWidth={2} />
              <Text className="text-white text-xs font-semibold ml-1.5">Por Hora</Text>
            </View>
          )}

          {/* Favorite Button */}
          <FavoriteButton
            isFavorite={isFavorite}
            onPress={handleFavorite}
            variant="solid"
            size="sm"
            style={[{ position: 'absolute', top: 12, right: 12 }, shadows.buttonLight]}
          />
        </View>

        {/* Content */}
        <View className="p-4">
          {/* Header Row */}
          <View className="flex-row justify-between items-start mb-2">
            <Text className="flex-1 text-lg font-semibold text-gray-900 mr-3" numberOfLines={1}>
              {name}
            </Text>
            {isPensao && minHourlyPrice ? (
              <View className="items-end">
                <Text className="text-lg font-bold text-purple-600">{formatCurrency(minHourlyPrice.price)}</Text>
                <Text className="text-xs text-gray-500">/ {minHourlyPrice.duration}h</Text>
              </View>
            ) : (
              <View className="items-end">
                {/* secondary-dark: 3.8:1 on white (large text); #10B981 gave 2.5:1 */}
                <Text className="text-lg font-bold text-secondary-dark">{formatCurrency(price)}</Text>
                <Text className="text-xs text-gray-500">/ noite</Text>
              </View>
            )}
          </View>

          {/* Location Row */}
          <View className="flex-row items-center mb-3 gap-1">
            <MapPin size={14} color="#737373" strokeWidth={2} />
            <Text className="text-[13px] text-gray-500 ml-1">{location}</Text>
            <Text className="text-[13px] text-gray-500 mx-1">·</Text>
            <StarRating rating={rating} reviews={reviews} size="sm" showReviews={false} />
            <Text className="text-[13px] text-gray-500">{formatReviewCount(reviews)}</Text>
          </View>

          {/* Specs Row — only data the API returned (beds/WC were hard-coded before) */}
          {(maxGuests || (amenities && amenities.length > 0)) ? (
            <View className="flex-row flex-wrap items-center gap-x-4 gap-y-1">
              {maxGuests ? (
                <View className="flex-row items-center gap-1.5">
                  <Users size={14} color="#737373" strokeWidth={2} />
                  <Text className="text-[13px] text-gray-500 font-medium">Até {maxGuests} hóspedes</Text>
                </View>
              ) : null}
              {amenities?.slice(0, 3).map((amenity) => (
                <Text key={amenity} className="text-[13px] text-gray-500 font-medium">
                  {amenity}
                </Text>
              ))}
            </View>
          ) : null}
        </View>
      </TouchableOpacity>
    </Animatable.View>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.id === nextProps.id &&
    prevProps.name === nextProps.name &&
    prevProps.location === nextProps.location &&
    prevProps.image === nextProps.image &&
    prevProps.rating === nextProps.rating &&
    prevProps.reviews === nextProps.reviews &&
    prevProps.price === nextProps.price &&
    prevProps.isFavorite === nextProps.isFavorite &&
    prevProps.category === nextProps.category &&
    prevProps.maxGuests === nextProps.maxGuests &&
    prevProps.amenities === nextProps.amenities &&
    prevProps.isAuthenticated === nextProps.isAuthenticated
  );
});
