/**
 * API error helpers
 * Turns HttpError objects (see src/lib/httpClient.ts) into user-facing Portuguese messages.
 * Backend error shape: { error: { code, message, details? } }
 */

interface ApiErrorBody {
  error?: { code?: string; message?: string; details?: Record<string, string[]> };
  message?: string | string[];
}

interface ErrorLike {
  status?: number;
  data?: unknown;
  message?: string;
}

export const getErrorStatus = (error: unknown): number | undefined =>
  (error as ErrorLike | null)?.status;

export const isNetworkError = (error: unknown): boolean => getErrorStatus(error) === 0;

/** Raw message sent by the server, if any */
export const getServerMessage = (error: unknown): string | undefined => {
  const data = (error as ErrorLike | null)?.data as ApiErrorBody | string | undefined;
  if (!data || typeof data === 'string') return undefined;
  const details = data.error?.details;
  if (details) {
    const first = Object.values(details).flat()[0];
    if (first) return first;
  }
  if (data.error?.message) return data.error.message;
  if (Array.isArray(data.message)) return data.message[0];
  return data.message;
};

/**
 * Best user-facing message for an error.
 * `overrides` maps HTTP status → message (e.g. { 401: 'Email ou palavra-passe incorretos' }).
 */
export const getApiErrorMessage = (
  error: unknown,
  fallback = 'Ocorreu um erro. Tente novamente.',
  overrides: Partial<Record<number, string>> = {}
): string => {
  const status = getErrorStatus(error);
  if (status === 0) {
    return 'Sem ligação ao servidor. Verifique a sua internet e tente novamente.';
  }
  if (status !== undefined && overrides[status]) return overrides[status] as string;
  if (status === 429) return 'Demasiadas tentativas. Aguarde um minuto e tente novamente.';
  if (status !== undefined && status >= 500) return 'O servidor está com problemas. Tente mais tarde.';
  return getServerMessage(error) || fallback;
};
