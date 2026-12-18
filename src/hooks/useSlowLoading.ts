/**
 * useSlowLoading
 * true once `isLoading` has been on for longer than `delayMs` — used to tell the user a
 * request is taking longer than usual (slow connection) and offer to retry.
 */

import { useEffect, useState } from 'react';

export function useSlowLoading(isLoading: boolean, delayMs = 8000): boolean {
  const [slow, setSlow] = useState(false);

  // Reset as soon as loading stops (adjusted during render)
  if (!isLoading && slow) setSlow(false);

  useEffect(() => {
    if (!isLoading) return;
    const timer = setTimeout(() => setSlow(true), delayMs);
    return () => clearTimeout(timer);
  }, [isLoading, delayMs]);

  return slow;
}
