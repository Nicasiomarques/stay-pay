/**
 * InlineError
 * Compact error state for a section inside a screen, with a retry action.
 */

import { View, Text, TouchableOpacity } from 'react-native';
import { getApiErrorMessage } from '@/utils/apiError';

interface InlineErrorProps {
  error: unknown;
  onRetry: () => void;
  title?: string;
}

export function InlineError({ error, onRetry, title = 'Não foi possível carregar' }: InlineErrorProps) {
  return (
    <View className="mx-5 p-4 bg-white rounded-2xl border border-gray-200 items-center">
      <Text className="text-sm font-semibold text-gray-900 text-center">{title}</Text>
      <Text className="text-xs text-gray-500 text-center mt-1">
        {getApiErrorMessage(error, 'Tente novamente dentro de instantes.')}
      </Text>
      <TouchableOpacity onPress={onRetry} accessibilityRole="button" className="mt-2 py-1 px-3">
        <Text className="text-sm font-semibold text-primary">Tentar novamente</Text>
      </TouchableOpacity>
    </View>
  );
}
