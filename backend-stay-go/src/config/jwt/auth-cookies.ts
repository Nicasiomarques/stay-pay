import type { CookieOptions, Request, Response } from 'express';

/**
 * Dashboard sessions (see docs/contracts/api-v1-contract.md, "Dashboard cookie sessions").
 * The dashboard sends `X-Client: dashboard`; the API then keeps both tokens in HttpOnly cookies
 * that JavaScript cannot read. Mobile keeps Bearer access tokens + refresh token in the body.
 */
export const ACCESS_TOKEN_COOKIE = 'staygo_at';
export const REFRESH_TOKEN_COOKIE = 'staygo_rt';
export const CLIENT_HEADER = 'x-client';
export const DASHBOARD_CLIENT = 'dashboard';

type HeaderSource = Pick<Request, 'headers'>;
type CookieSource = HeaderSource & { cookies?: Record<string, string | undefined> };

/**
 * CSRF guard for cookie auth: a cross-site page cannot add a custom header without a CORS
 * preflight (which the API does not allow for X-Client), and the cookies are SameSite=Strict.
 */
export function isDashboardClient(req: HeaderSource): boolean {
  return req.headers[CLIENT_HEADER] === DASHBOARD_CLIENT;
}

/** Cookie value, only for requests that carry `X-Client: dashboard`. */
export function readAuthCookie(req: CookieSource, name: string): string | null {
  if (!isDashboardClient(req)) return null;
  const value = req.cookies?.[name];
  return typeof value === 'string' && value.length > 0 ? value : null;
}

/** passport-jwt extractor: the access token cookie (dashboard requests only). */
export function accessTokenFromCookie(req: CookieSource): string | null {
  return readAuthCookie(req, ACCESS_TOKEN_COOKIE);
}

function isLocalhost(hostname: string | undefined): boolean {
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1';
}

/** HttpOnly; SameSite=Strict; Path=/; Secure except in development/test or on localhost. */
export function authCookieOptions(
  req: Pick<Request, 'hostname'>,
  maxAgeMs?: number,
): CookieOptions {
  const insecureAllowed = process.env.NODE_ENV !== 'production' || isLocalhost(req.hostname);
  return {
    httpOnly: true,
    secure: !insecureAllowed,
    sameSite: 'strict',
    path: '/',
    ...(maxAgeMs !== undefined && { maxAge: maxAgeMs }),
  };
}

export function setAuthCookies(
  req: Pick<Request, 'hostname'>,
  res: Response,
  tokens: { token: string; refreshToken: string },
  ttl: { accessMs: number; refreshMs: number },
): void {
  res.cookie(ACCESS_TOKEN_COOKIE, tokens.token, authCookieOptions(req, ttl.accessMs));
  res.cookie(REFRESH_TOKEN_COOKIE, tokens.refreshToken, authCookieOptions(req, ttl.refreshMs));
}

export function clearAuthCookies(req: Pick<Request, 'hostname'>, res: Response): void {
  res.clearCookie(ACCESS_TOKEN_COOKIE, authCookieOptions(req));
  res.clearCookie(REFRESH_TOKEN_COOKIE, authCookieOptions(req));
}
