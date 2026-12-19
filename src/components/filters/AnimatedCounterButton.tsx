import { useRef } from 'react';
import { TouchableOpacity } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { Minus, Plus } from 'lucide-react-native';
import { haptics } from '@/utils/haptics';

interface AnimatedCounterButtonProps {
  type: 'increment' | 'decrement';
  onPress: () => void;
  disabled?: boolean;
}

export function AnimatedCounterButton({ type, onPress, disabled }: AnimatedCounterButtonProps) {
  const btnRef = useRef<any>(null);

  const handlePressIn = () => {
    if (!disabled) {
      btnRef.current?.animate?.({ 0: { scale: 1 }, 1: { scale: 0.9 } }, 100);
    }
  };

  const handlePressOut = () => {
    if (!disabled) {
      btnRef.current?.animate?.({ 0: { scale: 0.9 }, 1: { scale: 1 } }, 100);
    }
  };

  const handlePress = () => {
    if (!disabled) {
      haptics.light();
      onPress();
    }
  };

  const Icon = type === 'increment' ? Plus : Minus;

  return (
    <Animatable.View ref={btnRef}>
      <TouchableOpacity
        className={`w-11 h-11 rounded-full bg-gray-100 items-center justify-center border border-gray-200 ${
          disabled ? 'opacity-50' : ''
        }`}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityLabel={type === 'increment' ? 'Aumentar' : 'Diminuir'}
        accessibilityState={{ disabled: !!disabled }}
        disabled={disabled}
        activeOpacity={1}
      >
        <Icon
          size={18}
          color={disabled ? '#D4D4D4' : '#171717'}
          strokeWidth={2}
        />
      </TouchableOpacity>
    </Animatable.View>
  );
}
