import { useRef } from 'react';
import { TouchableOpacity, Text } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { haptics } from '@/utils/haptics';

interface AnimatedChipProps {
  label: string;
  isActive: boolean;
  onPress: () => void;
}

export function AnimatedChip({ label, isActive, onPress }: AnimatedChipProps) {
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

  return (
    <Animatable.View ref={chipRef}>
      <TouchableOpacity
        className={`px-4 py-2.5 rounded-full border ${
          isActive
            ? 'bg-secondary border-secondary'
            : 'bg-gray-100 border-gray-200'
        }`}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        activeOpacity={1}
      >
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
