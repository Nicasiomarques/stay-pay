import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import tokenCookies from './tokenCookies';
import { logger } from './logger';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://10.99.248.73:3000/api/v1';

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

      try {
        const refreshToken = tokenCookies.getRefreshToken();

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
        processQueue(refreshError, null);
        tokenCookies.removeAll();

        if (typeof window !== 'undefined') {
          window.location.href = '/login';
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
    const data = error.response?.data as { message?: string } | undefined;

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