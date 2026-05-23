/**
 * API Configuration
 * Centralizes API-related configuration for different environments
 */

/**
 * Get the base URL for the API based on the current environment
 */
export const getApiBaseUrl = (): string => {
  // Check for environment variable first (for production/CI)
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }

  // Development environment defaults
  if (__DEV__) {
    // Use local IP for iOS/Android simulator compatibility
    // localhost doesn't work on iOS Simulator - need to use host machine IP
    return 'http://192.168.100.52:3000/api/v1';
  }

  // Production environment - should be set via EXPO_PUBLIC_API_URL
  // Fallback to production API URL (to be configured)
  return 'https://api.staygo.com/api/v1';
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
