/**
 * Password strength heuristic (UI hint only — the API only enforces a minimum of 8 characters)
 */

export const PASSWORD_MIN_LENGTH = 8;

export type PasswordStrength = 'weak' | 'medium' | 'strong';

export const getPasswordStrength = (password: string): PasswordStrength => {
  if (password.length < PASSWORD_MIN_LENGTH) return 'weak';
  let score = 0;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  if (password.length >= 12) score++;
  if (score >= 3) return 'strong';
  if (score >= 1) return 'medium';
  return 'weak';
};
