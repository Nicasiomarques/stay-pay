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