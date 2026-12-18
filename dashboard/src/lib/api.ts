import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import Router from 'next/router';
import tokenCookies from './tokenCookies';
import { logger } from './logger';

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

function processQueue(error: unknown, token: string | null = null) {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve(token);
    }
  });
  failedQueue = [];
}

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (typeof window !== 'undefined') {
    const token = tokenCookies.getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = (error as any).config as InternalAxiosRequestConfig & { _retry?: boolean };

    // Network error (backend offline, CORS, etc.)
    if (!error.response) {
      logger.error('[API] Network error:', error.message);
      return Promise.reject(error);
    }

    // 401 — try to refresh token
    if (error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      isRefreshing = true;

      const refreshToken = tokenCookies.getRefreshToken();
      try {
        if (refreshToken) {
          const response = await axios.post(`${API_URL}/auth/refresh`, {
            refreshToken,
          });

          const { token, refreshToken: newRefreshToken } = response.data;
          tokenCookies.setTokens(token, newRefreshToken);
          processQueue(null, token);

          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        }

        processQueue(error, null);
        tokenCookies.removeAll();
      } catch (refreshError) {
        // Another tab may have rotated the (shared cookie) refresh token at the same time:
        // if the cookie changed meanwhile, use the new access token instead of logging out.
        const rotatedToken = tokenCookies.getAccessToken();
        if (tokenCookies.getRefreshToken() !== refreshToken && rotatedToken) {
          processQueue(null, rotatedToken);
          originalRequest.headers.Authorization = `Bearer ${rotatedToken}`;
          return api(originalRequest);
        }

        processQueue(refreshError, null);
        tokenCookies.removeAll();

        if (typeof window !== 'undefined') {
          void Router.replace('/login');
        }
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export function isNetworkError(error: unknown): boolean {
  if (error instanceof AxiosError) {
    return !error.response;
  }
  return false;
}

export function getErrorMessage(error: unknown): string {
  if (isNetworkError(error)) {
    return 'Não foi possível ligar ao servidor. Verifique a sua ligação e tente novamente.';
  }

  if (error instanceof AxiosError) {
    const status = error.response?.status;
    // Backend shape (HttpExceptionFilter): { error: { code, message, details? }, requestId }
    const body = error.response?.data as
      | { message?: string; error?: { message?: string; details?: Record<string, string[]> } }
      | undefined;
    const firstDetail = body?.error?.details ? Object.values(body.error.details).flat()[0] : undefined;
    const data = { message: firstDetail || body?.error?.message || body?.message };

    if (status === 401) return 'Sessão expirada. Faça login novamente.';
    if (status === 403) return 'Não tem permissão para esta ação.';
    if (status === 404) return 'Recurso não encontrado.';
    if (status === 422) return data?.message || 'Dados inválidos. Verifique os campos.';
    if (status && status >= 500) return 'Erro interno do servidor. Tente novamente mais tarde.';
    if (data?.message) return data.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Ocorreu um erro inesperado.';
}

export default api;