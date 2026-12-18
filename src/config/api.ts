/**
 * API Configuration
 * Centralizes API-related configuration for different environments.
 *
 * Resolution order:
 * 1. EXPO_PUBLIC_API_URL (see .env.example) — always wins
 * 2. In development: the host of the machine running Metro (from expo-constants),
 *    so physical devices and simulators reach the local backend without a hard-coded IP
 * 3. http://localhost:3000/api/v1
 */

import Constants from 'expo-constants';

const API_PORT = 3000;
const API_PATH = '/api/v1';
const LOCALHOST_URL = `http://localhost:${API_PORT}${API_PATH}`;

/** Host (without port) of the dev server, e.g. "192.168.1.20" from "192.168.1.20:8081" */
const getDevServerHost = (): string | null => {
  const hostUri = Constants.expoConfig?.hostUri;
  if (!hostUri) return null;
  const host = hostUri.split(':')[0];
  return host || null;
};

/**
 * Get the base URL for the API based on the current environment
 */
export const getApiBaseUrl = (): string => {
  const envUrl = process.env.EXPO_PUBLIC_API_URL;
  if (envUrl) {
    return envUrl.replace(/\/+$/, '');
  }

  if (__DEV__) {
    const host = getDevServerHost();
    return host ? `http://${host}:${API_PORT}${API_PATH}` : LOCALHOST_URL;
  }

  // Production builds must define EXPO_PUBLIC_API_URL; localhost makes a misconfiguration obvious
  return LOCALHOST_URL;
};

/**
 * API Configuration object
 */
export const apiConfig = {
  baseUrl: getApiBaseUrl(),
  timeout: 30000, // 30 seconds default timeout
  version: 'v1',
} as const;

/**
 * Check if the app is running in development mode with the local backend
 */
export const isUsingLocalBackend = __DEV__ && apiConfig.baseUrl.includes('localhost');
