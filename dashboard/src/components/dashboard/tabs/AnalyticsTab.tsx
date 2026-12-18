import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useHotelOptions } from '@/hooks/useHotelOptions';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { SelectWithSearch } from '@/components/ui/select-with-search';
import { PageHeader } from '@/components/dashboard/common/PageHeader';
import { selectClassName } from '@/components/dashboard/bookings/BookingsFilters';
import { RevenueCard } from '@/components/dashboard/analytics/RevenueCard';
import { OccupancyCard } from '@/components/dashboard/analytics/OccupancyCard';
import { StatusBreakdown } from '@/components/dashboard/analytics/StatusBreakdown';
import { PERIOD_OPTIONS } from '@/components/dashboard/analytics/revenueBuckets';
import type { RevenuePeriod } from '@/types/api';

export function AnalyticsTab() {
  const { user } = useAuth();
  const isSuperuser = user?.role === 'SUPERUSER';
  const ownHotelId = user?.role === 'HOTEL_ADMIN' ? user.hotelId ?? undefined : undefined;

  const [period, setPeriod] = useState<RevenuePeriod>('30d');
  const [selectedHotelId, setSelectedHotelId] = useState<number | undefined>();
  const hotels = useHotelOptions(isSuperuser);
  const hotelId = isSuperuser ? selectedHotelId : ownHotelId;

  if (user?.role === 'HOTEL_ADMIN' && !ownHotelId) {
    return (
      <div className="space-y-6">
        <PageHeader title="Análises" />
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-600">Nenhum hotel associado ao seu utilizador.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Análises"
        description={isSuperuser ? 'Desempenho da plataforma ou de um hotel específico' : 'Desempenho do seu hotel'}
      />

      <Card>
        <CardContent className="pt-6 grid gap-4 md:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="analytics-period">Período</Label>
            <select
              id="analytics-period"
              className={selectClassName}
              value={period}
              onChange={(e) => setPeriod(e.target.value as RevenuePeriod)}
            >
              {PERIOD_OPTIONS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
          </div>
          {isSuperuser && (
            <div className="space-y-1.5">
              <Label>Hotel</Label>
              <SelectWithSearch
                value={selectedHotelId ? String(selectedHotelId) : ''}
                onChange={(v) => setSelectedHotelId(v ? Number(v) : undefined)}
                options={(hotels.data ?? []).map((h) => ({ value: String(h.id), label: h.name }))}
                placeholder={hotels.isLoading ? 'A carregar hotéis...' : 'Todos os hotéis'}
                emptyMessage="Nenhum hotel encontrado"
              />
            </div>
          )}
        </CardContent>
      </Card>

      <RevenueCard hotelId={hotelId} period={period} />

      <div className="grid gap-6 lg:grid-cols-2">
        <OccupancyCard hotelId={hotelId} />
        <StatusBreakdown hotelId={hotelId} />
      </div>
    </div>
  );
}
