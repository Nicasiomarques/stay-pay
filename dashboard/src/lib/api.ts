import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import Router from 'next/router';
import { logger } from './logger';

/**
 * Same-origin base path: Next.js rewrites /api/* to the backend's /api/v1/* (next.config.js), so the
 * backend's HttpOnly auth cookies are first-party and never readable from JavaScript.
 * `X-Client: dashboard` makes the backend use those cookies (and is its CSRF check).
 */
export const API_BASE_PATH = '/api';

const DASHBOARD_HEADERS = {
  'Content-Type': 'application/json',
  'X-Client': 'dashboard',
};

export const api = axios.create({
  baseURL: API_BASE_PATH,
  withCredentials: true,
  headers: DASHBOARD_HEADERS,
});

/** Endpoints whose 401 must not trigger a refresh (they are the session endpoints themselves). */
const NO_REFRESH_PATHS = ['/auth/login', '/auth/refresh', '/auth/logout'];

let refreshPromise: Promise<void> | null = null;

/** localStorage key with the time of the last successful refresh (shared by all tabs). */
const LAST_REFRESH_KEY = 'staygo:last-refresh';

function postRefresh(): Promise<void> {
  return axios
    .post(`${API_BASE_PATH}/auth/refresh`, {}, { withCredentials: true, headers: DASHBOARD_HEADERS })
    .then(() => {
      window.localStorage.setItem(LAST_REFRESH_KEY, String(Date.now()));
    });
}

/**
 * One refresh at a time, across tabs: refresh tokens are rotated with reuse detection, so two
 * tabs presenting the same refresh cookie would log the user out everywhere. The Web Locks API
 * serialises tabs; a tab that waited for the lock skips the refresh if another tab already
 * rotated the cookie after this request failed.
 */
function refreshSession(failedAt: number): Promise<void> {
  refreshPromise ??= (async () => {
    if (typeof navigator !== 'undefined' && navigator.locks) {
      await navigator.locks.request('staygo-refresh', async () => {
        const last = Number(window.localStorage.getItem(LAST_REFRESH_KEY) ?? 0);
        if (last > failedAt) return; // another tab refreshed meanwhile; the new cookie is set
        await postRefresh();
      });
    } else {
      await postRefresh();
    }
  })().finally(() => {
    refreshPromise = null;
  });
  return refreshPromise;
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;

    // Network error (backend offline, proxy down, etc.)
    if (!error.response) {
      logger.error('[API] Network error:', error.message);
      return Promise.reject(error);
    }

    const url = originalRequest?.url ?? '';
    const isSessionCall = NO_REFRESH_PATHS.some((path) => url.startsWith(path));

    // 401 — rotate the session cookies once, then replay the request.
    if (error.response.status === 401 && originalRequest && !originalRequest._retry && !isSessionCall) {
      originalRequest._retry = true;
      try {
        await refreshSession(Date.now());
        return api(originalRequest);
      } catch (refreshError) {
        if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
          void Router.replace('/login');
        }
        return Promise.reject(refreshError);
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