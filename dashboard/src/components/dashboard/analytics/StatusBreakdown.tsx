import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ErrorState, EmptyState } from '@/components/dashboard/common/StateViews';
import { useBookingStats } from '@/hooks/useBookings';
import { formatNumber } from '@/lib/format';
import { BOOKING_STATUS_LABELS } from '@/components/dashboard/bookings/bookingMeta';
import type { BookingStatus } from '@/types/api';

// Status colours: each row also carries its text label and count, so colour is never the only cue.
const ROWS: { status: BookingStatus; key: 'pending' | 'confirmed' | 'completed' | 'cancelled'; color: string }[] = [
  { status: 'PENDING', key: 'pending', color: '#B45309' },
  { status: 'CONFIRMED', key: 'confirmed', color: '#0E64D2' },
  { status: 'COMPLETED', key: 'completed', color: '#047857' },
  { status: 'CANCELLED', key: 'cancelled', color: '#6B7280' },
];

export function StatusBreakdown({ hotelId }: { hotelId?: number }) {
  const { data: stats, isLoading, error, refetch } = useBookingStats(hotelId);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Reservas por estado</CardTitle>
        <CardDescription>Todas as reservas, desde o início</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4" aria-busy="true">
            {ROWS.map((r) => <div key={r.key} className="h-8 bg-gray-200 animate-pulse rounded" />)}
          </div>
        ) : error || !stats ? (
          <ErrorState bare error={error} onRetry={() => refetch()} />
        ) : stats.total === 0 ? (
          <EmptyState title="Sem reservas" description="Ainda não existem reservas para analisar." />
        ) : (
          <ul className="space-y-4">
            {ROWS.map((row) => {
              const value = stats[row.key];
              const pct = stats.total > 0 ? Math.round((value / stats.total) * 100) : 0;
              return (
                <li key={row.key}>
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-medium text-gray-900">{BOOKING_STATUS_LABELS[row.status]}</span>
                    <span className="tabular-nums text-gray-700">
                      {formatNumber(value)} <span className="text-gray-500">({pct}%)</span>
                    </span>
                  </div>
                  <div
                    className="mt-1 h-2.5 w-full rounded-full bg-gray-100"
                    role="meter"
                    aria-label={BOOKING_STATUS_LABELS[row.status]}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={pct}
                  >
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: row.color }} />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
