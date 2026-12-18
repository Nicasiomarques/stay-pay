/**
 * PasswordStrengthHint
 * Three-segment bar + label under a new-password field.
 */

import { View, Text } from 'react-native';
import { getPasswordStrength, PASSWORD_MIN_LENGTH, type PasswordStrength } from '@/utils/passwordStrength';

const LEVELS: Record<PasswordStrength, { segments: number; color: string; label: string }> = {
  weak: { segments: 1, color: '#EF4444', label: 'Fraca' },
  medium: { segments: 2, color: '#F59E0B', label: 'Média' },
  strong: { segments: 3, color: '#10B981', label: 'Forte' },
};

export function PasswordStrengthHint({ password }: { password: string }) {
  if (!password) {
    return (
      <Text className="text-xs text-gray-500 -mt-2 mb-4">
        Mínimo {PASSWORD_MIN_LENGTH} caracteres. Combine maiúsculas, números e símbolos.
      </Text>
    );
  }

  const level = LEVELS[getPasswordStrength(password)];
  const tooShort = password.length < PASSWORD_MIN_LENGTH;

  return (
    <View className="-mt-2 mb-4" accessibilityLiveRegion="polite">
      <View className="flex-row gap-1 mb-1">
        {[0, 1, 2].map((index) => (
          <View
            key={index}
            className="flex-1 h-1 rounded-full"
            style={{ backgroundColor: index < level.segments ? level.color : '#E5E5E5' }}
          />
        ))}
      </View>
      <Text className="text-xs" style={{ color: level.color }}>
        Força: {level.label}
        {tooShort ? ` · mínimo ${PASSWORD_MIN_LENGTH} caracteres` : ''}
      </Text>
    </View>
  );
}
