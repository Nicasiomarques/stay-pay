/**
 * FadeInView
 * Subtle entrance animation for marketing/home content only (never forms).
 * - Caps duration (400ms) and delay (200ms) so content is never held back
 * - Renders a plain View when the OS "reduce motion" setting is on
 */

import type { ComponentProps } from 'react';
import { View } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { useReducedMotion } from 'react-native-reanimated';

type FadeInViewProps = ComponentProps<typeof View> & {
  animation?: 'fadeIn' | 'fadeInUp' | 'fadeInDown' | 'zoomIn';
  duration?: number;
  delay?: number;
  className?: string;
};

export function FadeInView({ animation = 'fadeIn', duration = 300, delay = 0, ...props }: FadeInViewProps) {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) return <View {...props} />;
  return (
    <Animatable.View
      animation={animation}
      duration={Math.min(duration, 400)}
      delay={Math.min(delay, 200)}
      useNativeDriver
      {...props}
    />
  );
}
