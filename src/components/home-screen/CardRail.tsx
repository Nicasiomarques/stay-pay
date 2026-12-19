/**
 * CardRail
 * Phones: horizontal carousel (unchanged behaviour). Tablet/desktop: a wrapping grid, so
 * cards stay comparable side by side instead of stretching or needing sideways scrolling.
 */

import { ScrollView, View, useWindowDimensions } from 'react-native';
import type { ReactNode } from 'react';
import { useBreakpoint, CONTENT_MAX_WIDTH } from '@/hooks/useBreakpoint';

const GAP = 16;
const GUTTER = 20;

interface CardRailProps<T> {
  items: T[];
  keyOf: (item: T) => string | number;
  renderItem: (item: T, cardWidth: number) => ReactNode;
  accessibilityLabel?: string;
}

/** Card width used by rails for the current window (phones: 45% of the screen) */
export function useRailCardWidth() {
  const { width } = useWindowDimensions();
  const { isDesktop, isTablet } = useBreakpoint();
  if (!isDesktop && !isTablet) return { cardWidth: width * 0.45, columns: 0 };
  const columns = isDesktop ? 4 : 3;
  const inner = Math.min(width, CONTENT_MAX_WIDTH) - GUTTER * 2;
  return { cardWidth: Math.floor((inner - GAP * (columns - 1)) / columns), columns };
}

export function CardRail<T>({ items, keyOf, renderItem, accessibilityLabel }: CardRailProps<T>) {
  const { cardWidth, columns } = useRailCardWidth();

  if (columns > 0) {
    return (
      <View
        className="flex-row flex-wrap"
        style={{ paddingHorizontal: GUTTER, gap: GAP }}
        accessibilityLabel={accessibilityLabel}
      >
        {items.map((item) => (
          <View key={keyOf(item)} style={{ width: cardWidth }}>
            {renderItem(item, cardWidth)}
          </View>
        ))}
      </View>
    );
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: GUTTER, gap: GAP }}
      accessibilityLabel={accessibilityLabel}
    >
      {items.map((item) => (
        <View key={keyOf(item)}>{renderItem(item, cardWidth)}</View>
      ))}
    </ScrollView>
  );
}
