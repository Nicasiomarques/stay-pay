/**
 * SkeletonHotelDetail Component
 * Modern loading skeleton for hotel detail page
 */

import React, { useEffect, useState } from 'react';
import { View, Animated, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface SkeletonBoxProps {
  width: number | string;
  height: number;
  opacity: Animated.AnimatedInterpolation<number>;
  style?: ViewStyle;
}

function SkeletonBox({ width, height, opacity, style }: SkeletonBoxProps) {
  return (
    <Animated.View
      className="bg-gray-200 rounded-lg"
      style={[{ width, height, opacity }, style] as unknown as ViewStyle}
    />
  );
}

export function SkeletonHotelDetail() {
  const [shimmerAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [shimmerAnim]);

  const shimmerOpacity = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Image Carousel Skeleton */}
      <SkeletonBox opacity={shimmerOpacity} width="100%" height={300} />

      <View className="p-6">
        {/* Header Skeleton */}
        <View className="mb-6">
          <SkeletonBox opacity={shimmerOpacity} width="80%" height={32} style={{ marginBottom: 8 }} />
          <SkeletonBox opacity={shimmerOpacity} width="50%" height={20} style={{ marginBottom: 8 }} />
          <SkeletonBox opacity={shimmerOpacity} width="40%" height={20} />
        </View>

        {/* Description Section Skeleton */}
        <View className="mb-8">
          <SkeletonBox opacity={shimmerOpacity} width="40%" height={24} style={{ marginBottom: 16 }} />
          <SkeletonBox opacity={shimmerOpacity} width="100%" height={16} style={{ marginBottom: 8 }} />
          <SkeletonBox opacity={shimmerOpacity} width="95%" height={16} style={{ marginBottom: 8 }} />
          <SkeletonBox opacity={shimmerOpacity} width="85%" height={16} />
        </View>

        {/* Amenities Section Skeleton */}
        <View className="mb-8">
          <SkeletonBox opacity={shimmerOpacity} width="35%" height={24} style={{ marginBottom: 16 }} />
          <View className="gap-4">
            {[1, 2, 3, 4].map((item) => (
              <View key={item} className="flex-row items-center">
                <SkeletonBox opacity={shimmerOpacity} width={20} height={20} style={{ marginRight: 12 }} />
                <SkeletonBox opacity={shimmerOpacity} width="60%" height={16} />
              </View>
            ))}
          </View>
        </View>

        {/* Rooms Section Skeleton */}
        <View className="mb-8">
          <SkeletonBox opacity={shimmerOpacity} width="45%" height={24} style={{ marginBottom: 16 }} />
          {[1, 2].map((item) => (
            <View key={item} className="flex-row justify-between items-center p-4 border border-gray-200 rounded-xl mb-3">
              <View className="flex-1">
                <SkeletonBox opacity={shimmerOpacity} width="60%" height={20} style={{ marginBottom: 8 }} />
                <SkeletonBox opacity={shimmerOpacity} width="40%" height={16} style={{ marginBottom: 8 }} />
                <SkeletonBox opacity={shimmerOpacity} width="35%" height={18} />
              </View>
              <SkeletonBox opacity={shimmerOpacity} width={90} height={40} style={{ borderRadius: 8 }} />
            </View>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}
