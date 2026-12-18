import React, { useRef, memo } from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { MapPin, Bed, Bath, Users, Clock } from 'lucide-react-native';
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
  beds?: number;
  baths?: number;
  guests?: number;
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
  beds = 2,
  baths = 2,
  guests = 4,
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
        accessibilityLabel={`${name}, ${location}`}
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
              <Text className="text-lg font-bold text-secondary">{formatCurrency(price)}</Text>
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

          {/* Specs Row */}
          <View className="flex-row gap-4">
            <View className="flex-row items-center gap-1.5">
              <Bed size={14} color="#737373" strokeWidth={2} />
              <Text className="text-[13px] text-gray-500 font-medium">{beds} Camas</Text>
            </View>
            <View className="flex-row items-center gap-1.5">
              <Bath size={14} color="#737373" strokeWidth={2} />
              <Text className="text-[13px] text-gray-500 font-medium">{baths} WC</Text>
            </View>
            <View className="flex-row items-center gap-1.5">
              <Users size={14} color="#737373" strokeWidth={2} />
              <Text className="text-[13px] text-gray-500 font-medium">{guests} Hóspedes</Text>
            </View>
          </View>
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
    prevProps.category === nextProps.category
  );
});
