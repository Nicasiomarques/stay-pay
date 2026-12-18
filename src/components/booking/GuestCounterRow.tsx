/**
 * GuestCounterRow
 * Label + accessible stepper (−/+) used by the dates & guests screen.
 */

import { View, Text, Pressable } from 'react-native';
import { Minus, Plus } from 'lucide-react-native';
import { haptics } from '@/utils/haptics';

interface GuestCounterRowProps {
  label: string;
  hint: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  divider?: boolean;
}

function StepButton({
  kind,
  disabled,
  label,
  onPress,
}: {
  kind: 'minus' | 'plus';
  disabled: boolean;
  label: string;
  onPress: () => void;
}) {
  const Icon = kind === 'minus' ? Minus : Plus;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className={`w-11 h-11 rounded-full items-center justify-center ${
        disabled ? 'bg-gray-100' : 'bg-white border border-gray-300 active:bg-gray-100'
      }`}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
    >
      <Icon size={18} color={disabled ? '#A3A3A3' : '#171717'} strokeWidth={2} />
    </Pressable>
  );
}

export function GuestCounterRow({ label, hint, value, min, max, onChange, divider }: GuestCounterRowProps) {
  const change = (next: number) => {
    haptics.light();
    onChange(Math.min(max, Math.max(min, next)));
  };

  return (
    <View className={`flex-row items-center justify-between py-3 ${divider ? 'border-b border-gray-200' : ''}`}>
      <View>
        <Text className="text-base font-medium text-gray-900">{label}</Text>
        <Text className="text-xs text-gray-500">{hint}</Text>
      </View>
      <View className="flex-row items-center gap-3">
        <StepButton kind="minus" disabled={value <= min} label={`Menos ${label.toLowerCase()}`} onPress={() => change(value - 1)} />
        <Text
          className="text-base font-semibold text-gray-900 w-6 text-center"
          accessibilityLiveRegion="polite"
          accessibilityLabel={`${value} ${label.toLowerCase()}`}
        >
          {value}
        </Text>
        <StepButton kind="plus" disabled={value >= max} label={`Mais ${label.toLowerCase()}`} onPress={() => change(value + 1)} />
      </View>
    </View>
  );
}
