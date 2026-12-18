import { createHmac, timingSafeEqual } from 'crypto';

export function signWebhookBody(rawBody: Buffer | string, secret: string): string {
  return createHmac('sha256', secret).update(rawBody).digest('hex');
}

/** Constant-time comparison of a hex HMAC-SHA256 signature (optionally prefixed "sha256="). */
export function isValidWebhookSignature(
  rawBody: Buffer,
  signature: string | undefined,
  secret: string | undefined,
): boolean {
  if (!secret || !signature) return false;
  const provided = signature.startsWith('sha256=') ? signature.slice(7) : signature;
  const expected = signWebhookBody(rawBody, secret);
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  return a.length === b.length && timingSafeEqual(a, b);
}
