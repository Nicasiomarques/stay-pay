/**
 * PageContainer
 * Centers page content and caps its width on tablet/desktop so lines and forms stay readable.
 * On phones it is a plain full-width View, so mobile layouts are unchanged.
 */

import { View, type ViewProps } from 'react-native';
import { CONTENT_MAX_WIDTH } from '@/hooks/useBreakpoint';

const WIDTHS = {
  /** Main app content (grids, lists) */
  page: CONTENT_MAX_WIDTH,
  /** Long-form reading, detail pages */
  reading: 760,
  /** Single forms (login, registo, palavra-passe) */
  form: 440,
} as const;

interface PageContainerProps extends ViewProps {
  width?: keyof typeof WIDTHS;
  /** Horizontal padding (px). Defaults to 0 so existing paddings keep working. */
  gutter?: number;
}

export function PageContainer({ width = 'page', gutter = 0, style, ...props }: PageContainerProps) {
  return (
    <View
      style={[
        { width: '100%', maxWidth: WIDTHS[width], alignSelf: 'center', paddingHorizontal: gutter },
        style,
      ]}
      {...props}
    />
  );
}
