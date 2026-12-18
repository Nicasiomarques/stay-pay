import { randomInt } from 'crypto';

/** No 0/O, 1/I/L to avoid confusion when read aloud or typed. */
export const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export function generateConfirmationCode(length = 6): string {
  let code = '';
  for (let i = 0; i < length; i++) {
    code += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  }
  return `SG-${code}`;
}

export function generatePaymentReference(): string {
  return `PAY-${Date.now().toString(36).toUpperCase()}-${generateConfirmationCode(8).slice(3)}`;
}
