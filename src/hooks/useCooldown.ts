/**
 * useCooldown
 * Seconds-based countdown (e.g. "Reenviar código em 42 s").
 * `start()` (re)starts it; `remaining` is 0 when the action is available again.
 */

import { useCallback, useEffect, useState } from 'react';

export function useCooldown(seconds: number, startActive = false) {
  const [remaining, setRemaining] = useState(startActive ? seconds : 0);

  useEffect(() => {
    if (remaining <= 0) return;
    const timer = setTimeout(() => setRemaining((value) => Math.max(0, value - 1)), 1000);
    return () => clearTimeout(timer);
  }, [remaining]);

  const start = useCallback(() => setRemaining(seconds), [seconds]);

  return { remaining, isActive: remaining > 0, start };
}
