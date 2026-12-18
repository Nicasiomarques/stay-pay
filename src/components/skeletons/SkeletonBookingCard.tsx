import { View, Animated } from 'react-native';
import { useShimmer, shimmerColors } from '@/utils/shimmer';

function Bar({ className, translateX }: { className: string; translateX: Animated.Value | Animated.AnimatedInterpolation<number> }) {
  return (
    <View className={`rounded overflow-hidden ${className}`} style={{ backgroundColor: shimmerColors.base }}>
      <Animated.View
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: shimmerColors.highlight,
          opacity: 0.5,
          transform: [{ translateX }],
        }}
      />
    </View>
  );
}

/** Placeholder with the same layout as BookingListCard */
export function SkeletonBookingCard() {
  const { translateX } = useShimmer();
  return (
    <View
      className="bg-white rounded-2xl p-4 mb-4 gap-3"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View className="flex-row justify-between">
        <Bar className="h-5 w-3/5" translateX={translateX} />
        <Bar className="h-5 w-20 rounded-full" translateX={translateX} />
      </View>
      <Bar className="h-4 w-2/3" translateX={translateX} />
      <Bar className="h-4 w-1/2" translateX={translateX} />
      <View className="pt-3 border-t border-gray-100 gap-2">
        <Bar className="h-3 w-24" translateX={translateX} />
        <Bar className="h-4 w-32" translateX={translateX} />
      </View>
    </View>
  );
}
