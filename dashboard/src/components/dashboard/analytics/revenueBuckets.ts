import type { RevenueData, RevenuePeriod } from '@/types/api';

export interface RevenueBucket {
  key: string;
  label: string;
  /** Long label for tooltips / table view. */
  fullLabel: string;
  revenue: number;
  bookings: number;
}

export const PERIOD_OPTIONS: { value: RevenuePeriod; label: string }[] = [
  { value: '7d', label: 'Últimos 7 dias' },
  { value: '30d', label: 'Últimos 30 dias' },
  { value: '90d', label: 'Últimos 90 dias' },
  { value: '1y', label: 'Último ano' },
];

const DAY = 24 * 60 * 60 * 1000;
const dayFmt = new Intl.DateTimeFormat('pt-PT', { day: '2-digit', month: '2-digit', timeZone: 'UTC' });
const longDayFmt = new Intl.DateTimeFormat('pt-PT', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC' });
const monthFmt = new Intl.DateTimeFormat('pt-PT', { month: 'short', timeZone: 'UTC' });
const longMonthFmt = new Intl.DateTimeFormat('pt-PT', { month: 'long', year: 'numeric', timeZone: 'UTC' });

function utcDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * The API returns one row per day that had revenue. Fill the gaps with zeros and group into
 * days (7d/30d), weeks (90d) or months (1y) so the time axis is continuous and readable.
 */
export function bucketRevenue(rows: RevenueData[], period: RevenuePeriod, now = new Date()): RevenueBucket[] {
  const byDay = new Map<string, RevenueData>();
  rows.forEach((r) => byDay.set(r.date.slice(0, 10), r));
  const today = utcDay(now);

  if (period === '1y') {
    const buckets: RevenueBucket[] = [];
    for (let i = 11; i >= 0; i--) {
      const start = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - i, 1));
      const key = start.toISOString().slice(0, 7);
      buckets.push({ key, label: monthFmt.format(start), fullLabel: longMonthFmt.format(start), revenue: 0, bookings: 0 });
    }
    rows.forEach((r) => {
      const bucket = buckets.find((b) => b.key === r.date.slice(0, 7));
      if (bucket) { bucket.revenue += r.revenue; bucket.bookings += r.bookings; }
    });
    return buckets;
  }

  const days = period === '7d' ? 7 : period === '30d' ? 30 : 90;
  const step = period === '90d' ? 7 : 1;
  const buckets: RevenueBucket[] = [];
  for (let offset = days - 1; offset >= 0; offset -= step) {
    const start = new Date(today.getTime() - offset * DAY);
    const span = Math.min(step, offset + 1);
    const end = new Date(start.getTime() + (span - 1) * DAY);
    let revenue = 0;
    let bookings = 0;
    for (let d = 0; d < span; d++) {
      const row = byDay.get(isoDay(new Date(start.getTime() + d * DAY)));
      if (row) { revenue += row.revenue; bookings += row.bookings; }
    }
    buckets.push({
      key: isoDay(start),
      label: dayFmt.format(start),
      fullLabel: span > 1 ? `${longDayFmt.format(start)} – ${longDayFmt.format(end)}` : longDayFmt.format(start),
      revenue,
      bookings,
    });
  }
  return buckets;
}

/** A "nice" axis maximum and 4 evenly spaced ticks. */
export function niceTicks(max: number, count = 4): number[] {
  if (max <= 0) return [0];
  const rough = max / count;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rough)));
  const residual = rough / magnitude;
  const nice = residual > 5 ? 10 : residual > 2 ? 5 : residual > 1 ? 2 : 1;
  const step = nice * magnitude;
  return Array.from({ length: count + 1 }, (_, i) => i * step);
}
