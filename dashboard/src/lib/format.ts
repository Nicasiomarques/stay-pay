import type { Hotel } from '@/types/api';

export function formatCurrency(value: number, currency: string = 'AOA'): string {
  return new Intl.NumberFormat('pt-AO', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
  }).format(value);
}

export function formatPriceRange(hotel: Hotel): string {
  const minPrice = hotel.minPrice ?? hotel.price;
  const maxPrice = hotel.maxPrice ?? hotel.price;
  if (maxPrice <= minPrice) return formatCurrency(minPrice);
  return `${formatCurrency(minPrice)} — ${formatCurrency(maxPrice)}`;
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat('pt-PT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(date));
}

export function formatDateTime(date: Date | string): string {
  return new Intl.DateTimeFormat('pt-PT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}
/**
 * Prisma `Decimal` columns are serialised as strings in JSON. Convert any money/number-ish
 * value to a finite number (0 when missing or invalid).
 */
export function toNumber(value: unknown): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value === 'string') {
    const parsed = parseFloat(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('pt-PT').format(value);
}

/** Compact currency for chart axes, e.g. "12,5 mil Kz". */
export function formatCompactCurrency(value: number): string {
  return `${new Intl.NumberFormat('pt-PT', { notation: 'compact', maximumFractionDigits: 1 }).format(value)} Kz`;
}
