/**
 * HotelResultCard
 * Horizontal result card for tablet/desktop: photo, name, location, rating, real amenities,
 * capacity, price and a clear call to action, so results can be compared row by row.
 * Only fields the API returns are shown.
 */

import { memo } from 'react';
import { View, Text, Pressable, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { useRouter, usePathname } from 'expo-router';
import { MapPin, Clock, Users } from 'lucide-react-native';
import { StarRating, FavoriteButton } from '@/components/ui';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatReviewCount } from '@/utils/formatters';
import { showToast } from '@/utils/toast';
import { shadows } from '@/utils/shadows';
import type { Hotel } from '@/types';

interface HotelResultCardProps {
  hotel: Hotel;
  isFavorite: boolean;
  onFavoritePress: () => void;
  isAuthenticated: boolean | null;
}

export function getCardPrice(hotel: Hotel): { amount: number; unit: string; spoken: string } {
  if (hotel.category === 'pensao' && hotel.pensaoDetails?.hourlyPrices?.length) {
    const min = hotel.pensaoDetails.hourlyPrices.reduce((a, b) => (b.price < a.price ? b : a));
    return { amount: min.price, unit: `/ ${min.duration}h`, spoken: `por ${min.duration} horas` };
  }
  return { amount: hotel.price, unit: '/ noite', spoken: 'por noite' };
}

export const HotelResultCard = memo(function HotelResultCard({
  hotel,
  isFavorite,
  onFavoritePress,
  isAuthenticated,
}: HotelResultCardProps) {
  const router = useRouter();
  const pathname = usePathname();
  // Narrower photo when the results column is narrow (e.g. 1024 px with the filters sidebar)
  const { width: windowWidth } = useWindowDimensions();
  const imageWidth = windowWidth < 1200 ? 200 : 260;
  const price = getCardPrice(hotel);
  const isPensao = hotel.category === 'pensao';
  const maxGuests = hotel.rooms?.length ? Math.max(...hotel.rooms.map((r) => r.capacity)) : undefined;
  const open = () => router.push(`/hotel/${hotel.id}`);

  const handleFavorite = () => {
    if (!isAuthenticated) {
      showToast.info('Inicie sessão para guardar favoritos');
      router.push({ pathname: '/auth', params: { returnTo: pathname } });
      return;
    }
    onFavoritePress();
  };

  return (
    <View className="flex-row bg-white rounded-2xl overflow-hidden mb-4 border border-gray-200" style={shadows.card}>
      <Pressable
        onPress={open}
        style={{ width: imageWidth, minHeight: 200 }}
        accessibilityRole="link"
        accessibilityLabel={`Fotografia de ${hotel.name}`}
        tabIndex={-1}
      >
        <Image
          source={{ uri: hotel.image }}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          contentFit="cover"
          accessible={false}
        />
        {isPensao && (
          <View className="absolute top-3 left-3 flex-row items-center bg-purple-700 px-3 py-1.5 rounded-full">
            <Clock size={14} color="#fff" strokeWidth={2} />
            <Text className="text-white text-xs font-semibold ml-1.5">Por hora</Text>
          </View>
        )}
      </Pressable>
      <FavoriteButton
        isFavorite={isFavorite}
        onPress={handleFavorite}
        variant="airbnb"
        size="md"
        style={{ position: 'absolute', top: 12, left: imageWidth - 52 }}
      />

      <View className="flex-1 flex-row p-5 gap-5">
        <View className="flex-1 min-w-0">
          <Pressable onPress={open} accessibilityRole="link" accessibilityLabel={`${hotel.name}, ver detalhes`}>
            <Text className="text-lg font-semibold text-gray-900" numberOfLines={2} accessibilityRole="header">
              {hotel.name}
            </Text>
          </Pressable>
          <View className="flex-row items-center gap-1 mt-1">
            <MapPin size={14} color="#525252" strokeWidth={2} />
            <Text className="text-sm text-gray-600" numberOfLines={1}>{hotel.location}</Text>
          </View>
          <View className="flex-row items-center gap-2 mt-2">
            <StarRating rating={hotel.rating} size="sm" showReviews={false} />
            <Text className="text-sm text-gray-600">{formatReviewCount(hotel.reviews)}</Text>
          </View>
          {hotel.amenities?.length ? (
            <View className="flex-row flex-wrap gap-2 mt-3" accessibilityLabel={`Comodidades: ${hotel.amenities.slice(0, 4).join(', ')}`}>
              {hotel.amenities.slice(0, 4).map((amenity) => (
                <View key={amenity} className="px-2.5 py-1 rounded-full bg-gray-100">
                  <Text className="text-xs font-medium text-gray-700">{amenity}</Text>
                </View>
              ))}
            </View>
          ) : null}
          {maxGuests ? (
            <View className="flex-row items-center gap-1.5 mt-3">
              <Users size={14} color="#525252" strokeWidth={2} />
              <Text className="text-sm text-gray-600">Quartos até {maxGuests} hóspedes</Text>
            </View>
          ) : null}
        </View>

        <View className="items-end justify-between" style={{ minWidth: 150 }}>
          <View className="items-end">
            {isPensao ? <Text className="text-xs text-gray-600">Desde</Text> : null}
            <Text className={`text-xl font-bold ${isPensao ? 'text-purple-700' : 'text-gray-900'}`}>
              {formatCurrency(price.amount)}
            </Text>
            <Text className="text-xs text-gray-600">{price.unit}</Text>
          </View>
          <Button size="md" onPress={open} accessibilityLabel={`Ver detalhes de ${hotel.name}`}>
            Ver detalhes
          </Button>
        </View>
      </View>
    </View>
  );
});
