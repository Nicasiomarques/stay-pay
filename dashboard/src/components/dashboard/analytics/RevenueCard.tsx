import { useMemo } from 'react';
import { TrendingUp } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ErrorState, EmptyState } from '@/components/dashboard/common/StateViews';
import { useRevenueData } from '@/hooks/useDashboard';
import { formatCurrency, formatNumber } from '@/lib/format';
import type { RevenuePeriod } from '@/types/api';
import { RevenueChart } from './RevenueChart';
import { bucketRevenue, PERIOD_OPTIONS } from './revenueBuckets';

const X_AXIS_TITLE: Record<RevenuePeriod, string> = { '7d': 'Dia', '30d': 'Dia', '90d': 'Semana', '1y': 'Mês' };

export function RevenueCard({ hotelId, period }: { hotelId?: number; period: RevenuePeriod }) {
  const { data, isLoading, error, refetch } = useRevenueData(hotelId, period);
  const buckets = useMemo(() => (data ? bucketRevenue(data.data, period) : []), [data, period]);
  const periodLabel = PERIOD_OPTIONS.find((p) => p.value === period)?.label ?? '';
  const average = data && data.totalBookings > 0 ? data.totalRevenue / data.totalBookings : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Receita ao longo do tempo</CardTitle>
        <CardDescription>{periodLabel} · reservas confirmadas e concluídas, pela data de criação</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="h-72 bg-gray-200 animate-pulse rounded-lg" aria-busy="true" />
        ) : error || !data ? (
          <ErrorState bare error={error} title="Erro ao carregar a receita" onRetry={() => refetch()} />
        ) : (
          <div className="space-y-6">
            <dl className="grid gap-4 sm:grid-cols-3">
              <div>
                <dt className="text-sm text-gray-600">Receita no período</dt>
                <dd className="text-2xl font-bold text-gray-900 tabular-nums">{formatCurrency(data.totalRevenue)}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-600">Reservas pagas/confirmadas</dt>
                <dd className="text-2xl font-bold text-gray-900 tabular-nums">{formatNumber(data.totalBookings)}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-600">Valor médio por reserva</dt>
                <dd className="text-2xl font-bold text-gray-900 tabular-nums">{formatCurrency(Math.round(average))}</dd>
              </div>
            </dl>
            {data.totalRevenue === 0 ? (
              <EmptyState icon={TrendingUp} title="Sem receita neste período" description="Experimente um período mais longo." />
            ) : (
              <RevenueChart buckets={buckets} xAxisTitle={X_AXIS_TITLE[period]} />
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
