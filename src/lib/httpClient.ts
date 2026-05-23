/**
 * HTTP Client abstraction layer for React Native
 * Provides a clean interface for making HTTP requests with:
 * - Type safety
 * - Request/Response interceptors
 * - Error handling
 * - Authentication token injection
 *
 * Note: This uses the native fetch API which works in React Native
 */

// Token utility functions (FE-004)

/**
 * Check if a token is expired based on its expiration date
 * @param expiresAt - ISO 8601 date string representing token expiration
 * @returns true if token is expired or invalid, false otherwise
 */
export function isTokenExpired(expiresAt: string | null | undefined): boolean {
  if (!expiresAt) {
    return true;
  }

  try {
    const expirationTime = new Date(expiresAt).getTime();
    const currentTime = Date.now();
    return currentTime >= expirationTime;
  } catch (error) {
    console.error('Error parsing token expiration date:', error);
    return true;
  }
}

/**
 * Get milliseconds until token expiration
 * @param expiresAt - ISO 8601 date string representing token expiration
 * @returns milliseconds until expiration, or 0 if already expired or invalid
 */
export function getTimeUntilExpiration(expiresAt: string | null | undefined): number {
  if (!expiresAt) {
    return 0;
  }

  try {
    const expirationTime = new Date(expiresAt).getTime();
    const currentTime = Date.now();
    const timeUntil = expirationTime - currentTime;
    return Math.max(0, timeUntil);
  } catch (error) {
    console.error('Error calculating time until expiration:', error);
    return 0;
  }
}

// Type for query parameters
export type QueryParams = Record<string, string | number | boolean | string[] | undefined>;

export interface RequestConfig extends RequestInit {
  params?: QueryParams;
  timeout?: number;
  skipAuthRedirect?: boolean; // If true, don't redirect to login on 401
}

export interface HttpResponse<T = unknown> {
  data: T;
  status: number;
  statusText: string;
  headers: Headers;
}

export interface HttpError extends Error {
  status?: number;
  statusText?: string;
  data?: unknown;
}

export type RequestInterceptor = (
  config: RequestConfig
) => RequestConfig | Promise<RequestConfig>;

export type ResponseInterceptor = <T>(
  response: HttpResponse<T>
) => HttpResponse<T> | Promise<HttpResponse<T>>;

export type ErrorInterceptor = (error: HttpError) => Promise<never>;

/**
 * HTTP Client interface
 * Can be implemented by different HTTP clients (fetch, axios, etc.)
 */
export interface IHttpClient {
  get<T = unknown>(url: string, config?: RequestConfig): Promise<HttpResponse<T>>;
  post<T = unknown>(url: string, data?: unknown, config?: RequestConfig): Promise<HttpResponse<T>>;
  patch<T = unknown>(url: string, data?: unknown, config?: RequestConfig): Promise<HttpResponse<T>>;
  put<T = unknown>(url: string, data?: unknown, config?: RequestConfig): Promise<HttpResponse<T>>;
  delete<T = unknown>(url: string, config?: RequestConfig): Promise<HttpResponse<T>>;

  setBaseURL(baseURL: string): void;
  setAuthToken(token: string | null): void;
  addRequestInterceptor(interceptor: RequestInterceptor): void;
  addResponseInterceptor(interceptor: ResponseInterceptor): void;
  addErrorInterceptor(interceptor: ErrorInterceptor): void;
}

/**
 * Fetch-based HTTP Client implementation
 * Uses React Native's global fetch API
 */
export class FetchHttpClient implements IHttpClient {
  private baseURL: string = '';
  private authToken: string | null = null;
  private requestInterceptors: RequestInterceptor[] = [];
  private responseInterceptors: ResponseInterceptor[] = [];
  private errorInterceptors: ErrorInterceptor[] = [];

  // Token refresh state management (FE-001)
  private isRefreshing: boolean = false;
  private refreshSubscribers: Array<(token: string) => void> = [];

  constructor(baseURL?: string) {
    if (baseURL) {
      this.baseURL = baseURL;
    }

    // Register 401 error interceptor for automatic token refresh (FE-003)
    this.addErrorInterceptor(async (error) => {
      // Only handle 401 errors
      if (error.status !== 401) {
        throw error;
      }

      // Get the original request URL from error if available
      const originalUrl = (error as any).config?.url || '';

      // IMPORTANT: Public routes should NOT send auth tokens (see buildHeaders)
      // If we get a 401 on a public route, it means the backend is misconfigured
      // or the route actually requires auth - in either case, don't redirect
      const publicRoutes = [
        '/hotels',
        '/offers',
        '/destinations',
        '/auth/login',
        '/auth/register',
      ];
      
      // Routes that are optional (used by hooks that handle 401 gracefully)
      // When these return 401, we clear auth but don't redirect
      const optionalRoutes = [
        '/users/profile',
        '/auth/me',
        '/favorites',
        '/bookings',
        '/reviews',
      ];
      
      // Check if this is a public route
      const isPublicRoute = publicRoutes.some(route => originalUrl.includes(route));
      const isOptionalRoute = optionalRoutes.some(route => originalUrl.includes(route));
      
      // For public routes, don't attempt refresh or redirect - just throw the error
      // Public routes should never receive 401 since we don't send tokens for them
      if (isPublicRoute) {
        if (__DEV__) {
          console.warn(`Received 401 on public route: ${originalUrl}. This should not happen.`);
        }
        throw error;
      }
      
      // For optional routes (favorites, profile, etc.), clear auth silently but don't redirect
      // These are used by components that handle unauthenticated state gracefully
      // (e.g., Home screen shows favorite button even for unauthenticated users)
      if (isOptionalRoute) {
        // Don't clear tokens or cache - just throw the error silently
        // The hooks with enabled: false won't even make these requests,
        // but if they do, we don't want to cascade into clearing everything
        throw error;
      }

      // Skip refresh for the refresh endpoint itself to prevent infinite loop
      // Check both with and without base URL
      if (originalUrl.includes('/auth/refresh')) {
        throw error;
      }

      // Check if this request was already retried
      if ((error as any)._retry) {
        throw error;
      }

      // Check if request config has skipAuthRedirect flag
      // This is set by hooks that want to handle 401 errors silently
      const skipRedirect = (error as any).config?.skipAuthRedirect;
      if (skipRedirect) {
        // Clear auth silently but don't redirect
        const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
        const AUTH_TOKEN_KEY = '@staygo:auth_token';
        const REFRESH_TOKEN_KEY = '@staygo:refresh_token';
        await AsyncStorage.multiRemove([AUTH_TOKEN_KEY, REFRESH_TOKEN_KEY, '@staygo:token_expires_at']);
        this.authToken = null;
        throw error;
      }

      // Mark this error as retried to prevent infinite loops
      (error as any)._retry = true;

      // Dynamic imports to avoid circular dependencies
      const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
      const AUTH_TOKEN_KEY = '@staygo:auth_token';
      const REFRESH_TOKEN_KEY = '@staygo:refresh_token';

      // Check if we have a refresh token first
      const storedRefreshToken = await AsyncStorage.getItem(REFRESH_TOKEN_KEY);
      
      // If no refresh token, logout and redirect
      if (!storedRefreshToken) {
        // For optional routes (profile, etc), just clear auth without redirect
        if (isOptionalRoute) {
          await AsyncStorage.multiRemove([AUTH_TOKEN_KEY, REFRESH_TOKEN_KEY, '@staygo:token_expires_at']);
          this.authToken = null;
          const { queryClient } = await import('@/config/queryClient');
          queryClient.clear();
          throw error;
        }
        
        const router = (await import('expo-router')).router;
        const { showToast } = await import('@/utils');
        const { queryClient } = await import('@/config/queryClient');
        
        await this.forceLogout(AsyncStorage, router, queryClient, showToast, AUTH_TOKEN_KEY, REFRESH_TOKEN_KEY);
        
        const sessionError = new Error('Sessão expirada') as HttpError;
        sessionError.status = 401;
        sessionError.statusText = 'Session Expired';
        throw sessionError;
      }

      const { getAuthGateway } = await import('@/config/dependencies');
      const { showToast } = await import('@/utils');
      const router = (await import('expo-router')).router;
      const { queryClient } = await import('@/config/queryClient');

      // If already refreshing, queue this request
      if (this.isRefreshing) {
        return new Promise((resolve, reject) => {
          this.addRefreshSubscriber((token: string) => {
            // Retry original request with new token
            this.authToken = token;
            resolve(this.retryRequest(error as HttpError));
          });
        });
      }

      // Start refresh process
      this.isRefreshing = true;

      try {
        // Call refresh token endpoint (we already verified storedRefreshToken exists above)
        const authGateway = getAuthGateway();
        const refreshResponse = await authGateway.refreshToken(storedRefreshToken);

        // Update auth token in HTTP client
        this.authToken = refreshResponse.token;

        // Store new tokens in AsyncStorage
        await AsyncStorage.setItem(AUTH_TOKEN_KEY, refreshResponse.token);
        await AsyncStorage.setItem(REFRESH_TOKEN_KEY, refreshResponse.refreshToken);

        // Notify all subscribers that refresh completed
        this.onRefreshed(refreshResponse.token);

        // Retry the original request with new token
        return this.retryRequest(error as HttpError);
      } catch (refreshError) {
        const errorStatus = (refreshError as any)?.status;
        const errorData = (refreshError as any)?.data;
        
        // Only log in development and for unexpected errors
        if (__DEV__) {
          console.log('Token refresh failed (expected when session expires):', {
            status: errorStatus,
            message: errorData?.error?.message || 'Session expired',
          });
        }

        // For optional routes, clear auth silently without redirect
        if (isOptionalRoute) {
          await AsyncStorage.multiRemove([AUTH_TOKEN_KEY, REFRESH_TOKEN_KEY, '@staygo:token_expires_at']);
          this.authToken = null;
          queryClient.clear();
          throw error;
        }

        // Refresh failed - force logout
        await this.forceLogout(AsyncStorage, router, queryClient, showToast, AUTH_TOKEN_KEY, REFRESH_TOKEN_KEY);

        // Create a user-friendly error that's not logged as a crash
        const sessionError = new Error('Sessão expirada') as HttpError;
        sessionError.status = 401;
        sessionError.statusText = 'Session Expired';
        throw sessionError;
      } finally {
        // Reset refresh state
        this.isRefreshing = false;
      }
    });
  }

  /**
   * Retry a failed request with the updated auth token
   */
  private async retryRequest(originalError: HttpError): Promise<HttpResponse> {
    // Extract original request details from the error
    const originalConfig = (originalError as any).config;

    if (!originalConfig) {
      throw originalError;
    }

    // Extract the relative URL by removing the base URL
    let relativeUrl = originalConfig.url;
    if (relativeUrl.startsWith(this.baseURL)) {
      relativeUrl = relativeUrl.substring(this.baseURL.length);
    }

    // Retry the request with updated token
    return this.request(relativeUrl, {
      method: originalConfig.method || 'GET',
      body: originalConfig.body,
      headers: originalConfig.headers,
      params: originalConfig.params,
      timeout: originalConfig.timeout,
    });
  }

  /**
   * Force logout by clearing tokens and redirecting to login
   */
  private async forceLogout(
    AsyncStorage: any,
    router: any,
    queryClient: any,
    showToast: any,
    authTokenKey: string,
    refreshTokenKey: string
  ): Promise<void> {
    try {
      // Clear tokens from AsyncStorage
      await AsyncStorage.multiRemove([authTokenKey, refreshTokenKey]);

      // Clear auth token from HTTP client
      this.authToken = null;

      // Clear React Query cache
      queryClient.clear();

      // Show toast message
      showToast.error('Sessão expirada. Faça login novamente');

      // Redirect to login screen
      router.replace('/auth');
    } catch (error) {
      console.error('Error during forced logout:', error);
    }
  }

  setBaseURL(baseURL: string): void {
    this.baseURL = baseURL;
  }

  setAuthToken(token: string | null): void {
    this.authToken = token;
  }

  addRequestInterceptor(interceptor: RequestInterceptor): void {
    this.requestInterceptors.push(interceptor);
  }

  addResponseInterceptor(interceptor: ResponseInterceptor): void {
    this.responseInterceptors.push(interceptor);
  }

  addErrorInterceptor(interceptor: ErrorInterceptor): void {
    this.errorInterceptors.push(interceptor);
  }

  // Subscriber management methods (FE-002)

  /**
   * Add a subscriber callback to be notified when token refresh completes
   * Used to queue concurrent requests that arrive while refreshing
   */
  private addRefreshSubscriber(callback: (token: string) => void): void {
    this.refreshSubscribers.push(callback);
  }

  /**
   * Notify all subscribers that token refresh completed with the new token
   * Clears the subscriber array after notifying
   */
  private onRefreshed(token: string): void {
    this.refreshSubscribers.forEach(callback => callback(token));
    this.refreshSubscribers = [];
  }

  async get<T = unknown>(url: string, config?: RequestConfig): Promise<HttpResponse<T>> {
    return this.request<T>(url, { ...config, method: 'GET' });
  }

  async post<T = unknown>(url: string, data?: unknown, config?: RequestConfig): Promise<HttpResponse<T>> {
    // Don't stringify FormData - pass it directly
    const body = data instanceof FormData ? data : JSON.stringify(data);
    return this.request<T>(url, { ...config, method: 'POST', body });
  }

  async patch<T = unknown>(url: string, data?: unknown, config?: RequestConfig): Promise<HttpResponse<T>> {
    return this.request<T>(url, { ...config, method: 'PATCH', body: JSON.stringify(data) });
  }

  async put<T = unknown>(url: string, data?: unknown, config?: RequestConfig): Promise<HttpResponse<T>> {
    return this.request<T>(url, { ...config, method: 'PUT', body: JSON.stringify(data) });
  }

  async delete<T = unknown>(url: string, config?: RequestConfig): Promise<HttpResponse<T>> {
    return this.request<T>(url, { ...config, method: 'DELETE' });
  }

  private async request<T = unknown>(url: string, config: RequestConfig = {}): Promise<HttpResponse<T>> {
    try {
      // Apply request interceptors
      let finalConfig = config;
      for (const interceptor of this.requestInterceptors) {
        finalConfig = await interceptor(finalConfig);
      }

      // Build full URL
      const fullURL = this.buildURL(url, finalConfig.params);

      // Build headers (pass body to detect FormData and url to check if public route)
      const headers = this.buildHeaders(finalConfig.headers, finalConfig.body, fullURL);

      // Make request with timeout support
      const response = await this.fetchWithTimeout(fullURL, {
        ...finalConfig,
        headers,
      }, finalConfig.timeout);

      // Parse response
      let data: T;
      const contentType = response.headers.get('content-type');

      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        data = await response.text() as T;
      }

      // Check for HTTP errors
      if (!response.ok) {
        const error: HttpError = new Error(response.statusText) as HttpError;
        error.status = response.status;
        error.statusText = response.statusText;
        error.data = data;
        // Store original request config for retry (FE-003)
        (error as any).config = {
          url: fullURL,
          method: finalConfig.method || 'GET',
          body: finalConfig.body,
          headers: finalConfig.headers,
          params: finalConfig.params,
          timeout: finalConfig.timeout,
        };
        throw error;
      }

      // Build response object
      let httpResponse: HttpResponse<T> = {
        data,
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
      };

      // Apply response interceptors
      for (const interceptor of this.responseInterceptors) {
        httpResponse = await interceptor(httpResponse);
      }

      return httpResponse;
    } catch (error) {
      // Apply error interceptors
      const httpError = this.normalizeError(error);

      for (const interceptor of this.errorInterceptors) {
        await interceptor(httpError);
      }

      throw httpError;
    }
  }

  private buildURL(url: string, params?: QueryParams): string {
    const fullURL = url.startsWith('http') ? url : `${this.baseURL}${url}`;

    if (!params) {
      return fullURL;
    }

    const queryString = Object.entries(params)
      .filter(([, value]) => value !== undefined)
      .flatMap(([key, value]) => {
        // Handle arrays by creating multiple params with the same key
        if (Array.isArray(value)) {
          return value.map(item => `${encodeURIComponent(key)}=${encodeURIComponent(String(item))}`);
        }
        return `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`;
      })
      .join('&');

    return queryString ? `${fullURL}?${queryString}` : fullURL;
  }

  // List of public routes that should not include auth token
  private publicRoutes = [
    '/hotels',
    '/offers',
    '/destinations',
    '/auth/login',
    '/auth/register',
    '/auth/refresh',
  ];

  private isPublicRoute(url: string): boolean {
    return this.publicRoutes.some(route => url.includes(route));
  }

  private buildHeaders(customHeaders?: HeadersInit, body?: unknown, url?: string): Headers {
    const headers = new Headers(customHeaders);

    // Set default content type if not provided
    // Don't set Content-Type for FormData (browser/fetch will set with boundary)
    if (!headers.has('Content-Type') && !(body instanceof FormData)) {
      headers.set('Content-Type', 'application/json');
    }

    // Add auth token if available AND route is not public
    // Public routes should not send auth tokens to avoid 401 errors
    if (this.authToken && url && !this.isPublicRoute(url)) {
      headers.set('Authorization', `Bearer ${this.authToken}`);
    }

    return headers;
  }

  private async fetchWithTimeout(
    url: string,
    config: RequestInit,
    timeout: number = 30000
  ): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        ...config,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }

  private normalizeError(error: unknown): HttpError {
    if (error instanceof Error) {
      const httpError = error as HttpError;
      if (!httpError.status) {
        httpError.status = 0;
        httpError.statusText = 'Network Error';
      }
      return httpError;
    }

    const httpError = new Error('Unknown error occurred') as HttpError;
    httpError.status = 0;
    httpError.statusText = 'Unknown Error';
    return httpError;
  }
}

/**
 * Create a default HTTP client instance
 */
export const createHttpClient = (baseURL?: string): IHttpClient => {
  return new FetchHttpClient(baseURL);
};
