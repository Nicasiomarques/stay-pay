import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ErrorState, EmptyState } from '@/components/dashboard/common/StateViews';
import { useOccupancyData } from '@/hooks/useDashboard';
import { formatNumber } from '@/lib/format';
import { Building } from 'lucide-react';

export function OccupancyCard({ hotelId }: { hotelId?: number }) {
  const { data, isLoading, error, refetch } = useOccupancyData(hotelId);
  const rate = Math.min(100, Math.max(0, data?.occupancyRate ?? 0));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Taxa de ocupação</CardTitle>
        <CardDescription>Mês corrente · estimativa calculada pelo servidor</CardDescription>
      </CardHeader>
      <CardContent>
        {!hotelId ? (
          <EmptyState icon={Building} title="Selecione um hotel" description="A ocupação é calculada por hotel." />
        ) : isLoading ? (
          <div className="h-28 bg-gray-200 animate-pulse rounded-lg" aria-busy="true" />
        ) : error || !data ? (
          <ErrorState bare error={error} onRetry={() => refetch()} />
        ) : data.totalRooms === 0 ? (
          <EmptyState icon={Building} title="Sem quartos registados" description="Adicione quartos para calcular a ocupação." />
        ) : (
          <div>
            <p className="text-4xl font-bold text-gray-900 tabular-nums">{rate}%</p>
            <div
              className="mt-3 h-3 w-full rounded-full bg-gray-100"
              role="meter"
              aria-label="Taxa de ocupação"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={rate}
            >
              <div className="h-full rounded-full bg-primary" style={{ width: `${rate}%` }} />
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-gray-600">Quartos</dt>
                <dd className="font-medium text-gray-900 tabular-nums">{formatNumber(data.totalRooms)}</dd>
              </div>
              <div>
                <dt className="text-gray-600">Reservas este mês</dt>
                <dd className="font-medium text-gray-900 tabular-nums">{formatNumber(data.currentMonth.totalBookings)}</dd>
              </div>
            </dl>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
