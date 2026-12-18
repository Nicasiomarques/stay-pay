export const formatCurrency = (amount: number): string => {
  return `${amount.toLocaleString('pt-AO')} Kz`;
};

export const formatPriceCompact = (amount: number): string => {
  if (amount >= 1000) {
    return `${(amount / 1000).toFixed(0)}k Kz`;
  }
  return `${amount.toLocaleString('pt-AO')} Kz`;
};

export const formatReviewCount = (count: number): string => {
  if (count >= 1000) {
    return `(${(count / 1000).toFixed(1)}K)`;
  }
  return `(${count})`;
};

export const formatGuestCount = (guests: { adults: number; children: number }): string => {
  const parts: string[] = [];

  if (guests.adults > 0) {
    parts.push(`${guests.adults} ${guests.adults === 1 ? 'adulto' : 'adultos'}`);
  }

  if (guests.children > 0) {
    parts.push(`${guests.children} ${guests.children === 1 ? 'criança' : 'crianças'}`);
  }

  return parts.join(', ') || '0 hóspedes';
};

export const formatNightCount = (count: number): string => {
  return `${count} ${count === 1 ? 'noite' : 'noites'}`;
};

/** Locale used for every date shown in the app (Angolan users read European-Portuguese dates) */
const DATE_LOCALE = 'pt-PT';

const DATE_STYLES: Record<'numeric' | 'short' | 'long' | 'weekday', Intl.DateTimeFormatOptions> = {
  numeric: { day: '2-digit', month: '2-digit', year: 'numeric' }, // "05/03/2026"
  short: { day: 'numeric', month: 'short', year: 'numeric' }, // "5/03/2026" style (short month name)
  long: { day: '2-digit', month: 'long', year: 'numeric' }, // "05 de março de 2026"
  weekday: { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }, // "qui., 5 de mar. de 2026"
};

/** Formats a Date or ISO string; returns "-" for empty/invalid values */
export const formatDate = (
  value: Date | string | null | undefined,
  style: keyof typeof DATE_STYLES = 'short'
): string => {
  if (!value) return '-';
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString(DATE_LOCALE, DATE_STYLES[style]);
};

/** "14:30" */
export const formatTime = (value: Date | string | null | undefined): string => {
  if (!value) return '-';
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleTimeString(DATE_LOCALE, { hour: '2-digit', minute: '2-digit' });
};
