import { useRef } from 'react';
import { TouchableOpacity, Text, View } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { haptics } from '@/utils/haptics';
import { colors } from '@theme';

interface AnimatedChipProps {
  label: string;
  icon?: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  isActive: boolean;
  onPress: () => void;
}

export function AnimatedChip({ label, icon: Icon, isActive, onPress }: AnimatedChipProps) {
  const chipRef = useRef<any>(null);

  const handlePressIn = () => {
    chipRef.current?.animate?.({ 0: { scale: 1 }, 1: { scale: 0.95 } }, 100);
  };

  const handlePressOut = () => {
    chipRef.current?.animate?.({ 0: { scale: 0.95 }, 1: { scale: 1 } }, 100);
  };

  const handlePress = () => {
    haptics.light();
    onPress();
  };

  const iconColor = isActive ? '#FFFFFF' : colors.gray500;

  return (
    <Animatable.View ref={chipRef}>
      <TouchableOpacity
        className={`flex-row items-center px-4 py-2.5 rounded-full border ${
          isActive
            ? 'bg-secondary border-secondary'
            : 'bg-gray-100 border-gray-200'
        }`}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        activeOpacity={1}
      >
        {Icon && (
          <View className="mr-1.5">
            <Icon size={14} color={iconColor} strokeWidth={2} />
          </View>
        )}
        <Text
          className={`text-sm font-medium ${
            isActive ? 'text-white' : 'text-gray-600'
          }`}
        >
          {label}
        </Text>
      </TouchableOpacity>
    </Animatable.View>
  );
}