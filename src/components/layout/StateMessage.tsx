/**
 * StateMessage
 * Centered empty / error / info state with a clear next step (one or two actions).
 * Width is capped so the text block and its buttons stay aligned on wide screens.
 */

import { View, Text } from 'react-native';
import type { ComponentType } from 'react';
import { Button } from '@/components/ui/button';
import { colors } from '@theme';

interface StateAction {
  label: string;
  onPress: () => void;
  loading?: boolean;
}

interface StateMessageProps {
  icon?: ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  title: string;
  message?: string;
  primaryAction?: StateAction;
  secondaryAction?: StateAction;
  /** 'error' announces the message to screen readers */
  tone?: 'neutral' | 'error';
  /** Fill the available height and center vertically */
  fill?: boolean;
}

export function StateMessage({
  icon: Icon,
  title,
  message,
  primaryAction,
  secondaryAction,
  tone = 'neutral',
  fill = false,
}: StateMessageProps) {
  const isError = tone === 'error';
  return (
    <View
      className={`items-center justify-center px-6 py-12 ${fill ? 'flex-1' : ''}`}
      accessibilityRole={isError ? 'alert' : undefined}
      accessibilityLiveRegion={isError ? 'polite' : undefined}
    >
      <View style={{ width: '100%', maxWidth: 400, alignItems: 'center' }}>
        {Icon ? (
          <View
            className={`w-16 h-16 rounded-full items-center justify-center mb-4 ${isError ? 'bg-red-50' : 'bg-blue-50'}`}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            <Icon size={28} color={isError ? '#DC2626' : colors.primary} strokeWidth={1.75} />
          </View>
        ) : null}
        <Text className="text-lg font-semibold text-gray-900 text-center mb-2" accessibilityRole="header">
          {title}
        </Text>
        {message ? (
          <Text className="text-sm text-gray-500 text-center leading-5 mb-6">{message}</Text>
        ) : null}
        {(primaryAction || secondaryAction) && (
          <View className="w-full gap-3" style={{ maxWidth: 320 }}>
            {primaryAction ? (
              <Button fullWidth onPress={primaryAction.onPress} loading={primaryAction.loading}>
                {primaryAction.label}
              </Button>
            ) : null}
            {secondaryAction ? (
              <Button fullWidth variant="outline" onPress={secondaryAction.onPress} loading={secondaryAction.loading}>
                {secondaryAction.label}
              </Button>
            ) : null}
          </View>
        )}
      </View>
    </View>
  );
}
