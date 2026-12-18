import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  StyleSheet,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Heart, Waves, Crown, Mountain, Briefcase, type LucideIcon } from 'lucide-react-native';
import { haptics } from '@/utils/haptics';

const COLLECTION_ICONS: Record<string, LucideIcon> = {
  heart: Heart,
  waves: Waves,
  crown: Crown,
  mountain: Mountain,
  briefcase: Briefcase,
};

interface CollectionCardProps {
  id: string;
  title: string;
  description: string;
  hotelCount: number;
  image: string;
  iconName?: string;
}

const shadowStyle = {
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.15,
  shadowRadius: 12,
  elevation: 6,
};

export function CollectionCard({
  id,
  title,
  description,
  hotelCount,
  image,
  iconName = '',
}: CollectionCardProps) {
  const router = useRouter();
  const [scaleAnim] = useState(new Animated.Value(1));
  const IconComponent = iconName ? COLLECTION_ICONS[iconName] : null;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.98,
      useNativeDriver: true,
      tension: 100,
      friction: 7,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 100,
      friction: 7,
    }).start();
  };

  const handlePress = () => {
    haptics.medium();
    router.push(`/collection/${id}`);
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
        className="w-80 h-[180px] rounded-[20px] overflow-hidden mr-4"
        style={shadowStyle}
      >
        <View className="w-full h-full">
          <Image
            source={{ uri: image }}
            style={[StyleSheet.absoluteFill, { borderRadius: 20 }]}
            contentFit="cover"
          />
          <LinearGradient
            colors={['rgba(0,0,0,0.3)', 'rgba(0,0,0,0.7)']}
            className="flex-1 justify-end p-5"
          >
            <View className="gap-1">
              {IconComponent && (
                <View className="mb-1">
                  <IconComponent size={28} color="#FFFFFF" strokeWidth={1.5} />
                </View>
              )}
              <Text className="text-[22px] font-bold text-white leading-7">
                {title}
              </Text>
              <Text
                className="text-sm text-white opacity-90 leading-5 mt-1"
                numberOfLines={2}
              >
                {description}
              </Text>
              <Text className="text-[13px] font-semibold text-white opacity-85 mt-2">
                {hotelCount} {hotelCount === 1 ? 'hotel' : 'hotéis'}
              </Text>
            </View>
          </LinearGradient>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}
