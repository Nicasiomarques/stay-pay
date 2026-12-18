import { REFRESH_TOKEN_COOKIE, readAuthCookie } from '@config/jwt/auth-cookies';
import { hashToken } from './token.utils';

interface TrackerRequest {
  headers: Record<string, string | string[] | undefined>;
  cookies?: Record<string, string | undefined>;
  body?: { refreshToken?: unknown };
  ip?: string;
}

/**
 * Throttler tracker for POST /auth/refresh: one bucket per refresh token (sha256, body or dashboard
 * cookie) instead of per IP, so thousands of users behind one carrier CGNAT IP do not share a limit.
 * Requests without a token fall back to the IP. Random-token floods are still capped per IP by the
 * global `ipCeiling` throttler (AppModule).
 */
export function refreshTokenTracker(req: TrackerRequest): string {
  const fromBody = typeof req.body?.refreshToken === 'string' ? req.body.refreshToken : null;
  const token = fromBody || readAuthCookie(req, REFRESH_TOKEN_COOKIE);
  return token ? `rt:${hashToken(token)}` : `ip:${req.ip ?? 'unknown'}`;
}
