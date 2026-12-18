/**
 * Angolan phone number helpers (mobile money)
 * Accepts "9XXXXXXXX", "+244 9XX XXX XXX", "244…" or "00244…".
 */

const ANGOLA_MOBILE_REGEX = /^(?:\+?244|00244)?(9\d{8})$/;

/** Returns the number as +2449XXXXXXXX, or null if it is not a valid Angolan mobile number */
export const normalizeAngolanPhone = (input: string): string | null => {
  const compact = input.replace(/[\s\-().]/g, '');
  const match = compact.match(ANGOLA_MOBILE_REGEX);
  return match ? `+244${match[1]}` : null;
};

export const isValidAngolanPhone = (input: string): boolean => normalizeAngolanPhone(input) !== null;
