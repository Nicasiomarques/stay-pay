/**
 * useBreakpoint Hook
 * Responsive breakpoints derived from the live window size (re-renders on resize / rotation).
 *
 * - mobile:  < 768 px  (phones, one-column flow, bottom tab bar)
 * - tablet:  768–1023 px (wider grids, bottom tab bar kept)
 * - desktop: ≥ 1024 px (top navigation, side filters, multi-column grids)
 */

import { useWindowDimensions } from 'react-native';

export const BREAKPOINTS = { tablet: 768, desktop: 1024, wide: 1280 } as const;

/** Max width of the main content column on large screens */
export const CONTENT_MAX_WIDTH = 1200;

export type Breakpoint = 'mobile' | 'tablet' | 'desktop';

export function useBreakpoint() {
  const { width, height } = useWindowDimensions();
  const breakpoint: Breakpoint =
    width >= BREAKPOINTS.desktop ? 'desktop' : width >= BREAKPOINTS.tablet ? 'tablet' : 'mobile';

  return {
    width,
    height,
    breakpoint,
    isMobile: breakpoint === 'mobile',
    isTablet: breakpoint === 'tablet',
    isDesktop: breakpoint === 'desktop',
    /** Tablet or desktop */
    isWide: breakpoint !== 'mobile',
  };
}

/** Number of grid columns for hotel cards at a given content width */
export function gridColumns(contentWidth: number, minCardWidth = 260): number {
  return Math.max(1, Math.floor(contentWidth / minCardWidth));
}
