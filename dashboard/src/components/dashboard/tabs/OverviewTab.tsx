import { useAuth } from '@/contexts/AuthContext';
import { useDashboardStats, useRecentBookings } from '@/hooks/useDashboard';
import { StatCard } from '@/components/dashboard/StatCard';
import { DollarSign, Calendar, TrendingUp, Building, WifiOff } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/format';
import { ErrorState } from '@/components/dashboard/common/StateViews';
import { StatusBreakdown } from '@/components/dashboard/analytics/StatusBreakdown';
import { BookingStatusBadge } from '@/components/dashboard/bookings/StatusBadge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { isNetworkError } from '@/lib/api';
import type { Booking } from '@/types/api';

export function OverviewTab() {
  const { user } = useAuth();
  const hotelId = user?.role === 'HOTEL_ADMIN' && user.hotelId ? user.hotelId : undefined;
  const { data: stats, isLoading: statsLoading, error: statsError, refetch: refetchStats } = useDashboardStats(hotelId);
  const { data: recentBookings, isLoading: bookingsLoading, error: bookingsError, refetch: refetchBookings } = useRecentBookings(hotelId, 5);

  const isOffline = isNetworkError(statsError) || isNetworkError(bookingsError);

  if (isOffline) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Visão Geral</h1>
          <p className="text-gray-500 mt-1">
            {user?.role === 'SUPERUSER'
              ? 'Bem-vindo ao painel de administração da StayGo'
              : 'Bem-vindo ao painel do seu hotel'}
          </p>
        </div>

        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <div className="mx-auto h-16 w-16 bg-amber-100 rounded-full flex items-center justify-center mb-4">
                <WifiOff className="h-8 w-8 text-amber-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Servidor indisponível</h3>
              <p className="text-gray-500 mt-2 max-w-md mx-auto">
                Não foi possível ligar ao servidor. Verifique se o servidor está a correr e tente novamente.
              </p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => { refetchStats(); refetchBookings(); }}
              >
                Tentar novamente
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Visão Geral</h1>
        <p className="text-gray-500 mt-1">
          {user?.role === 'SUPERUSER'
            ? 'Bem-vindo ao painel de administração da StayGo'
            : 'Bem-vindo ao painel do seu hotel'}
        </p>
      </div>

      {statsLoading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-gray-200 animate-pulse rounded-xl" />
          ))}
        </div>
      ) : stats ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Receita Total" value={stats.totalRevenue} icon={DollarSign} hint={`Este mês: ${formatCurrency(stats.monthlyRevenue)}`} />
          <StatCard title="Reservas" value={stats.totalBookings} format="number" icon={Calendar} />
          <StatCard title="Reservas Ativas" value={stats.activeBookings} format="number" icon={TrendingUp} hint="Pendentes e confirmadas" />
          {stats.totalHotels !== null ? (
            <StatCard title="Hotéis" value={stats.totalHotels} format="number" icon={Building} />
          ) : (
            <StatCard title="Quartos" value={stats.totalRooms ?? 0} format="number" icon={Building} />
          )}
        </div>
      ) : (
        <ErrorState error={statsError} title="Erro ao carregar estatísticas" onRetry={() => refetchStats()} />
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Reservas Recentes</CardTitle></CardHeader>
          <CardContent>
            {bookingsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (<div key={i} className="h-16 bg-gray-200 animate-pulse rounded-lg" />))}
              </div>
            ) : bookingsError ? (
              <ErrorState bare error={bookingsError} onRetry={() => refetchBookings()} />
            ) : recentBookings && recentBookings.length > 0 ? (
              <div className="space-y-3">
                {recentBookings.map((booking: Booking) => (
                  <div key={booking.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{booking.hotel?.name || 'Hotel'}</p>
                      <p className="text-sm text-gray-500">
                        {booking.user?.name ?? 'Hóspede'} · {formatDate(booking.checkIn)} · {formatCurrency(booking.totalPrice)}
                      </p>
                    </div>
                    <BookingStatusBadge status={booking.status} />
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">Nenhuma reserva ainda.</p>
            )}
          </CardContent>
        </Card>

        <StatusBreakdown hotelId={hotelId} />
      </div>
    </div>
  );
}