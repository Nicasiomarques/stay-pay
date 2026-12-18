export const EXAMPLE_JWT_SECRET = 'staygo-secret-key-change-in-production';

/**
 * Returns JWT_SECRET or throws. Fails fast so the app never signs tokens with
 * a missing or publicly known secret in production.
 */
export function getJwtSecret(env: NodeJS.ProcessEnv = process.env): string {
  const secret = env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is required');
  }
  if (env.NODE_ENV === 'production' && secret === EXAMPLE_JWT_SECRET) {
    throw new Error('JWT_SECRET must not be the example value in production');
  }
  return secret;
}
