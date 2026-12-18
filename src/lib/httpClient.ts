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

// Type for query parameters
export type QueryParams = Record<string, string | number | boolean | string[] | undefined>;

export interface RequestConfig extends RequestInit {
  params?: QueryParams;
  timeout?: number;
  skipAuthRedirect?: boolean; // If true, don't redirect to login when the session cannot be refreshed
  /** Internal: set on the retry after a token refresh, to avoid refresh loops */
  _retried?: boolean;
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

/**
 * Error interceptors may recover from an error by resolving with a response
 * (e.g. retry after refreshing the token) or re-throw (the same or another error).
 */
export type ErrorInterceptor = (error: HttpError) => Promise<HttpResponse<unknown>>;

/** Request details attached to an HttpError so it can be retried */
interface FailedRequestConfig {
  url: string;
  method: string;
  body?: BodyInit | null;
  headers?: HeadersInit;
  params?: QueryParams;
  timeout?: number;
  skipAuthRedirect?: boolean;
  _retried?: boolean;
}

type HttpErrorWithConfig = HttpError & { config?: FailedRequestConfig };

/** Requests that must never trigger a token refresh on 401 */
const AUTH_ENDPOINTS = [
  '/auth/login',
  '/auth/register',
  '/auth/refresh',
  '/auth/logout',
  '/auth/forgot-password',
  '/auth/reset-password',
];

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

  /** Single-flight refresh: concurrent 401s wait for the same refresh */
  private refreshPromise: Promise<string> | null = null;

  constructor(baseURL?: string) {
    if (baseURL) {
      this.baseURL = baseURL;
    }

    // 401 → refresh the access token once (rotating the refresh token) and retry
    this.addErrorInterceptor((error) => this.handleUnauthorized(error as HttpErrorWithConfig));
  }

  private async handleUnauthorized(error: HttpErrorWithConfig): Promise<HttpResponse<unknown>> {
    const config = error.config;
    if (error.status !== 401 || !config) throw error;
    if (config._retried) throw error;
    if (AUTH_ENDPOINTS.some((route) => config.url.includes(route))) throw error;

    const { tokenStorage } = await import('./tokenStorage');
    await tokenStorage.ensureLoaded();

    // Not logged in at all: nothing to refresh, let the caller handle the 401
    if (!tokenStorage.getRefreshToken()) throw error;

    let newToken: string;
    try {
      newToken = await this.refreshAccessToken();
    } catch (refreshError) {
      const status = (refreshError as HttpError)?.status;
      // Network problem: keep the session, surface the network error
      if (status === 0 || status === undefined || status >= 500 || status === 429) {
        throw refreshError;
      }
      // Refresh token invalid / revoked / reused → session is over
      await this.endSession(!config.skipAuthRedirect);
      const sessionError = new Error('Sessão expirada') as HttpError;
      sessionError.status = 401;
      sessionError.statusText = 'Session Expired';
      throw sessionError;
    }

    this.authToken = newToken;
    return this.retryRequest(config);
  }

  /** Calls POST /auth/refresh once for all concurrent callers and saves the rotated tokens */
  private refreshAccessToken(): Promise<string> {
    if (!this.refreshPromise) {
      this.refreshPromise = (async () => {
        const { tokenStorage } = await import('./tokenStorage');
        const refreshToken = tokenStorage.getRefreshToken();
        if (!refreshToken) {
          const err = new Error('No refresh token') as HttpError;
          err.status = 401;
          throw err;
        }
        const response = await this.post<{ token: string; refreshToken: string; expiresAt: string }>(
          '/auth/refresh',
          { refreshToken }
        );
        // Refresh tokens are rotated on every refresh: always store the new one
        await tokenStorage.save(response.data);
        return response.data.token;
      })().finally(() => {
        this.refreshPromise = null;
      });
    }
    return this.refreshPromise;
  }

  /** Clears the local session and (optionally) sends the user to the login screen */
  private async endSession(redirect: boolean): Promise<void> {
    try {
      const { tokenStorage } = await import('./tokenStorage');
      const { queryClient } = await import('@/config/queryClient');
      this.authToken = null;
      await tokenStorage.clear();
      queryClient.clear();
      if (redirect) {
        const { showToast } = await import('@/utils/toast');
        const { router } = await import('expo-router');
        showToast.error('Sessão expirada. Faça login novamente');
        router.replace('/auth');
      }
    } catch (error) {
      if (__DEV__) console.warn('Error ending session:', error);
    }
  }

  /**
   * Retry a failed request with the updated auth token
   */
  private retryRequest(config: FailedRequestConfig): Promise<HttpResponse<unknown>> {
    let relativeUrl = config.url;
    if (relativeUrl.startsWith(this.baseURL)) {
      relativeUrl = relativeUrl.substring(this.baseURL.length);
    }
    // Params are already encoded in config.url
    return this.request(relativeUrl, {
      method: config.method,
      body: config.body,
      headers: config.headers,
      timeout: config.timeout,
      skipAuthRedirect: config.skipAuthRedirect,
      _retried: true,
    });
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
      const headers = this.buildHeaders(finalConfig.headers, finalConfig.body, fullURL, finalConfig.method || 'GET');

      // Make request with timeout support
      const { params, timeout, skipAuthRedirect, _retried, ...fetchInit } = finalConfig;
      const response = await this.fetchWithTimeout(fullURL, {
        ...fetchInit,
        headers,
      }, timeout);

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
        // Store original request config for retry after a token refresh
        (error as HttpErrorWithConfig).config = {
          url: fullURL,
          method: finalConfig.method || 'GET',
          body: finalConfig.body,
          headers: finalConfig.headers,
          params: finalConfig.params,
          timeout: finalConfig.timeout,
          skipAuthRedirect: finalConfig.skipAuthRedirect,
          _retried: finalConfig._retried,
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
      // Apply error interceptors: the first one that resolves recovers the request
      let currentError = this.normalizeError(error);

      for (const interceptor of this.errorInterceptors) {
        try {
          return (await interceptor(currentError)) as HttpResponse<T>;
        } catch (interceptorError) {
          currentError = this.normalizeError(interceptorError);
        }
      }

      throw currentError;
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

  // Public read-only routes: GET requests to these never carry the auth token,
  // so an expired token can't break browsing. Writes (e.g. POST /hotels/:id/reviews)
  // always send it.
  private publicReadRoutes = ['/hotels', '/offers', '/destinations'];
  private anonymousRoutes = ['/auth/login', '/auth/register', '/auth/refresh'];

  private isPublicRoute(url: string, method: string): boolean {
    if (this.anonymousRoutes.some(route => url.includes(route))) return true;
    return method === 'GET' && this.publicReadRoutes.some(route => url.includes(route));
  }

  private buildHeaders(customHeaders?: HeadersInit, body?: unknown, url?: string, method = 'GET'): Headers {
    const headers = new Headers(customHeaders);

    // Set default content type if not provided
    // Don't set Content-Type for FormData (browser/fetch will set with boundary)
    if (!headers.has('Content-Type') && !(body instanceof FormData)) {
      headers.set('Content-Type', 'application/json');
    }

    if (this.authToken && url && !this.isPublicRoute(url, method)) {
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
