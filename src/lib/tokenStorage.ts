/**
 * Token storage
 * Auth tokens live in expo-secure-store (Keychain / Keystore). On web, where
 * SecureStore is not available, they fall back to AsyncStorage (localStorage).
 * Non-secret data (preferences, recent searches...) stays in AsyncStorage.
 *
 * Keeps an in-memory copy so the HTTP client and auth hooks can read tokens
 * synchronously, and notifies subscribers when the session changes.
 */

import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

export interface StoredTokens {
  token: string;
  refreshToken: string;
  expiresAt?: string | null;
}

// SecureStore keys only allow [A-Za-z0-9._-]
const KEYS = {
  token: 'staygo.auth_token',
  refreshToken: 'staygo.refresh_token',
  expiresAt: 'staygo.token_expires_at',
} as const;

// Legacy AsyncStorage keys (before tokens moved to SecureStore)
const LEGACY_KEYS = ['@staygo:auth_token', '@staygo:refresh_token', '@staygo:token_expires_at'];

const useSecureStore = Platform.OS !== 'web';

const getItem = (key: string) =>
  useSecureStore ? SecureStore.getItemAsync(key) : AsyncStorage.getItem(key);
const setItem = (key: string, value: string) =>
  useSecureStore ? SecureStore.setItemAsync(key, value) : AsyncStorage.setItem(key, value);
const removeItem = (key: string) =>
  useSecureStore ? SecureStore.deleteItemAsync(key) : AsyncStorage.removeItem(key);

let cache: { token: string | null; refreshToken: string | null; expiresAt: string | null } = {
  token: null,
  refreshToken: null,
  expiresAt: null,
};
let loadPromise: Promise<void> | null = null;
let loaded = false;
const listeners = new Set<() => void>();

const notify = () => listeners.forEach((listener) => listener());

/** Moves tokens saved by older versions in AsyncStorage into SecureStore, then deletes them */
const migrateLegacyTokens = async () => {
  const entries = await AsyncStorage.multiGet(LEGACY_KEYS);
  const [token, refreshToken, expiresAt] = entries.map(([, value]) => value);
  if (!token && !refreshToken && !expiresAt) return;
  if (token && refreshToken) {
    await setItem(KEYS.token, token);
    await setItem(KEYS.refreshToken, refreshToken);
    if (expiresAt) await setItem(KEYS.expiresAt, expiresAt);
  }
  await AsyncStorage.multiRemove(LEGACY_KEYS);
};

const load = async () => {
  try {
    await migrateLegacyTokens();
  } catch (error) {
    if (__DEV__) console.warn('[tokenStorage] legacy migration failed', error);
  }
  try {
    const [token, refreshToken, expiresAt] = await Promise.all([
      getItem(KEYS.token),
      getItem(KEYS.refreshToken),
      getItem(KEYS.expiresAt),
    ]);
    cache = { token, refreshToken, expiresAt };
  } catch (error) {
    if (__DEV__) console.warn('[tokenStorage] could not read tokens', error);
    cache = { token: null, refreshToken: null, expiresAt: null };
  }
  loaded = true;
};

export const tokenStorage = {
  /** Loads tokens (and migrates legacy ones) once. Safe to call many times. */
  ensureLoaded(): Promise<void> {
    if (!loadPromise) loadPromise = load().then(notify);
    return loadPromise;
  },

  isLoaded(): boolean {
    return loaded;
  },

  getAccessToken: () => cache.token,
  getRefreshToken: () => cache.refreshToken,
  getExpiresAt: () => cache.expiresAt,

  /** A session exists while we hold a refresh token (the access token can be refreshed) */
  hasSession: () => !!(cache.refreshToken || cache.token),

  async save({ token, refreshToken, expiresAt }: StoredTokens): Promise<void> {
    cache = { token, refreshToken, expiresAt: expiresAt ?? null };
    notify();
    await setItem(KEYS.token, token);
    await setItem(KEYS.refreshToken, refreshToken);
    if (expiresAt) await setItem(KEYS.expiresAt, expiresAt);
    else await removeItem(KEYS.expiresAt);
  },

  async clear(): Promise<void> {
    const hadSession = tokenStorage.hasSession();
    cache = { token: null, refreshToken: null, expiresAt: null };
    if (hadSession) notify();
    await Promise.all(Object.values(KEYS).map((key) => removeItem(key).catch(() => undefined)));
  },

  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
