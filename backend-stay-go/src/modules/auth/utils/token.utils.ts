import { createHash, randomBytes } from 'crypto';

export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;
export const REFRESH_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000;

/** Opaque refresh token: 48 random bytes, base64url. */
export function generateRefreshToken(): string {
  return randomBytes(48).toString('base64url');
}

/** Only the sha256 of a refresh token is stored. */
export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}
