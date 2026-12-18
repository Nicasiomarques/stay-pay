import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { haptics } from '@/utils/haptics';
import { useRouter } from 'expo-router';
import { formatCurrency } from '@/utils/formatters';

interface OfferCardProps {
  id: number;
  hotelId: number;
  title: string;
  description: string;
  discountPercent: number;
  originalPrice: number;
  discountedPrice: number;
  image: string;
  hotelName: string;
  hotelLocation: string;
  services?: string[];
  servicePrices?: number[];
}

export const OfferCard = React.memo(function OfferCard({
  id,
  hotelId,
  title,
  description,
  discountPercent,
  originalPrice,
  discountedPrice,
  image,
  hotelName,
  hotelLocation,
  services = [],
}: OfferCardProps) {
  const router = useRouter();

  const handlePress = () => {
    haptics.light();
    router.push(`/hotel/${hotelId}`);
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.9}
      className="w-[280px] bg-white rounded-2xl overflow-hidden mr-4 border border-gray-100"
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${hotelName}`}
    >
      {/* Image */}
      <View className="relative">
        <Image
          source={{ uri: image }}
          className="w-full h-[160px]"
          resizeMode="cover"
        />
        {/* Discount Badge */}
        <View className="absolute top-3 left-3 bg-[#0E64D2] px-3 py-1.5 rounded-full">
          <Text className="text-white text-xs font-bold">-{discountPercent}%</Text>
        </View>
      </View>

      {/* Content */}
      <View className="p-4">
        <Text className="text-lg font-bold text-gray-900" numberOfLines={1}>
          {title}
        </Text>
        
        <Text className="text-sm text-gray-600 mt-1" numberOfLines={2}>
          {description}
        </Text>

        <View className="mt-2">
          <Text className="text-xs text-gray-500" numberOfLines={1}>
            {hotelName}
          </Text>
          <Text className="text-xs text-gray-400" numberOfLines={1}>
            {hotelLocation}
          </Text>
        </View>

        <View className="flex-row items-center justify-between mt-3">
          <View className="flex-row items-center gap-2">
            <Text className="text-sm text-gray-400 line-through">
              {formatCurrency(originalPrice)}
            </Text>
          </View>
          <Text className="text-lg font-bold text-[#0E64D2]">
            {formatCurrency(discountedPrice)}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
});