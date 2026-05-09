import React, { useRef, memo } from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { MapPin, Bed, Bath, Users, Clock } from 'lucide-react-native';
import { haptics } from '@/utils/haptics';
import { shadows } from '@/utils/shadows';
import { useRouter } from 'expo-router';
import { StarRating, FavoriteButton } from '@/components/ui';
import { formatCurrency, formatReviewCount } from '@/utils/formatters';
import { useFavorites, useToggleFavorite } from '@/hooks/queries';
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
  /** Use internal favorite state from API instead of props */
  useInternalFavorite?: boolean;
  /** Hotel category (e.g. hotel, pensao, luxury, resort) */
  category?: string;
  /** Pensão details for hourly pricing */
  pensaoDetails?: PensaoDetails;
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
  isFavorite: isFavoriteProp = false,
  onFavoritePress,
  useInternalFavorite = true,
  category,
  pensaoDetails,
}: HotelCardLargeProps) {
  const router = useRouter();
  const cardRef = useRef<any>(null);

  // Get favorites from API
  const { data: favorites } = useFavorites();
  const toggleFavoriteMutation = useToggleFavorite();

  // Check if hotel is in favorites list
  const isInFavorites = favorites?.some((fav) => fav.hotelId === id) ?? false;
  const isFavorite = useInternalFavorite ? isInFavorites : isFavoriteProp;

  // Check if this is a pensão
  const isPensao = category === 'pensao';

  // Get minimum hourly price for pensões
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
    if (onFavoritePress) {
      onFavoritePress();
    } else {
      haptics.medium();
      toggleFavoriteMutation.mutate({ hotelId: id, isFavorite });
    }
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
  // Custom comparison to avoid unnecessary re-renders
  // Only re-render if props that affect rendering change
  return (
    prevProps.id === nextProps.id &&
    prevProps.name === nextProps.name &&
    prevProps.location === nextProps.location &&
    prevProps.image === nextProps.image &&
    prevProps.rating === nextProps.rating &&
    prevProps.reviews === nextProps.reviews &&
    prevProps.price === nextProps.price &&
    prevProps.category === nextProps.category
  );
});
