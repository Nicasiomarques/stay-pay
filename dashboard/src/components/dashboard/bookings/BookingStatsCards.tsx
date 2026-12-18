import { CalendarCheck, Clock, DollarSign } from 'lucide-react';
import { StatCard } from '@/components/dashboard/StatCard';
import { ErrorState, StatCardsSkeleton } from '@/components/dashboard/common/StateViews';
import { useBookingStats } from '@/hooks/useBookings';

export function BookingStatsCards({ hotelId }: { hotelId?: number }) {
  const { data: stats, isLoading, error, refetch } = useBookingStats(hotelId);

  if (isLoading) return <StatCardsSkeleton />;
  if (error || !stats) {
    return <ErrorState error={error} title="Erro ao carregar estatísticas" onRetry={() => refetch()} />;
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      <StatCard title="Total de reservas" value={stats.total} format="number" icon={CalendarCheck} />
      <StatCard title="Pendentes" value={stats.pending} format="number" icon={Clock} hint="Aguardam confirmação" />
      <StatCard
        title="Confirmadas / concluídas"
        value={`${stats.confirmed} / ${stats.completed}`}
        icon={CalendarCheck}
      />
      <StatCard
        title="Receita"
        value={stats.totalRevenue}
        icon={DollarSign}
        hint={`Confirmadas e concluídas · ${stats.cancelled} canceladas`}
      />
    </div>
  );
}

