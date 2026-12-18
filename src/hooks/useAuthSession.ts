/**
 * useAuthSession
 * Reactive authentication state backed by tokenStorage (SecureStore).
 * Returns null while tokens are being loaded, then true/false.
 * Updates automatically on login, logout, refresh failure.
 */

import { useEffect, useSyncExternalStore } from 'react';
import { tokenStorage } from '@/lib/tokenStorage';

const getSnapshot = (): boolean | null =>
  tokenStorage.isLoaded() ? tokenStorage.hasSession() : null;

export function useAuthSession(): boolean | null {
  const isAuthenticated = useSyncExternalStore(tokenStorage.subscribe, getSnapshot, getSnapshot);

  useEffect(() => {
    tokenStorage.ensureLoaded();
  }, []);

  return isAuthenticated;
}
