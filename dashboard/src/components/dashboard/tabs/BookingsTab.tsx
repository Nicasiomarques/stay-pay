import { useState } from 'react';
import { CalendarX } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useBookings, useUpdateBookingStatus } from '@/hooks/useBookings';
import { useHotelOptions } from '@/hooks/useHotelOptions';
import { getErrorMessage } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { TableSkeleton } from '@/components/ui/table-skeleton';
import { PageHeader } from '@/components/dashboard/common/PageHeader';
import { EmptyState, ErrorState } from '@/components/dashboard/common/StateViews';
import { toast } from '@/components/ui/toaster';
import { ConfirmDialog } from '@/components/dashboard/common/ConfirmDialog';
import { BookingStatsCards } from '@/components/dashboard/bookings/BookingStatsCards';
import { BookingsFilters } from '@/components/dashboard/bookings/BookingsFilters';
import { BookingsTable } from '@/components/dashboard/bookings/BookingsTable';
import { useBookingsView } from '@/components/dashboard/bookings/useBookingsView';
import { BOOKING_STATUS_LABELS } from '@/components/dashboard/bookings/bookingMeta';
import type { Booking, BookingStatus } from '@/types/api';

export function BookingsTab() {
  const { user } = useAuth();
  const isSuperuser = user?.role === 'SUPERUSER';
  const ownHotelId = user?.role === 'HOTEL_ADMIN' ? user.hotelId ?? undefined : undefined;

  const [status, setStatus] = useState<BookingStatus | ''>('');
  const [selectedHotelId, setSelectedHotelId] = useState<number | undefined>();
  const hotelId = isSuperuser ? selectedHotelId : ownHotelId;

  const hotels = useHotelOptions(isSuperuser);
  const { data: bookings, isLoading, error, refetch } = useBookings(hotelId, status || undefined);
  const updateStatus = useUpdateBookingStatus();
  const view = useBookingsView(bookings ?? [], `${hotelId ?? ''}-${status}`);

  const [toCancel, setToCancel] = useState<Booking | null>(null);

  if (user?.role === 'HOTEL_ADMIN' && !ownHotelId) {
    return (
      <div className="space-y-6">
        <PageHeader title="Reservas" description="Gira as reservas do hotel" />
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-600">Nenhum hotel associado ao seu utilizador.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const applyStatus = async (booking: Booking, next: BookingStatus) => {
    try {
      await updateStatus.mutateAsync({ id: booking.id, status: next });
      toast.success(
        `Reserva ${booking.confirmationCode ?? `#${booking.id}`} marcada como ${BOOKING_STATUS_LABELS[next].toLowerCase()}.`
      );
      setToCancel(null);
    } catch (err) {
      // Cancel errors stay inside the confirm dialog; others go to a toast
      if (next !== 'CANCELLED') toast.error(getErrorMessage(err));
      else throw err;
    }
  };

  const handleChangeStatus = (booking: Booking, next: BookingStatus) => {
    if (next === 'CANCELLED') {
      updateStatus.reset();
      setToCancel(booking);
      return;
    }
    void applyStatus(booking, next);
  };

  const hasFilters = !!status || !!selectedHotelId || !!view.search;
  const clearFilters = () => {
    setStatus('');
    setSelectedHotelId(undefined);
    view.setSearch('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reservas"
        description={isSuperuser ? 'Reservas de todos os hotéis da plataforma' : 'Gira as reservas do seu hotel'}
      />

      <BookingStatsCards hotelId={hotelId} />

      <Card>
        <CardContent className="pt-6">
          <BookingsFilters
            search={view.search}
            onSearchChange={view.setSearch}
            status={status}
            onStatusChange={setStatus}
            hotelFilter={isSuperuser ? {
              value: selectedHotelId,
              onChange: setSelectedHotelId,
              options: hotels.data ?? [],
              loading: hotels.isLoading,
            } : undefined}
          />
        </CardContent>
      </Card>

      {isLoading ? (
        <Card><TableSkeleton rows={6} columns={8} /></Card>
      ) : error ? (
        <ErrorState error={error} title="Erro ao carregar reservas" onRetry={() => refetch()} />
      ) : view.filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={CalendarX}
            title={hasFilters ? 'Nenhuma reserva corresponde aos filtros' : 'Ainda não há reservas'}
            description={hasFilters ? 'Altere ou limpe os filtros para ver mais resultados.' : 'As novas reservas feitas na aplicação aparecem aqui.'}
            action={hasFilters ? <Button variant="outline" size="sm" onClick={clearFilters}>Limpar filtros</Button> : undefined}
          />
        </Card>
      ) : (
        <BookingsTable
          bookings={view.pageItems}
          totalCount={view.filtered.length}
          page={view.page}
          totalPages={view.totalPages}
          onPageChange={view.setPage}
          showHotel={isSuperuser}
          pendingId={updateStatus.isPending ? updateStatus.variables?.id ?? null : null}
          onChangeStatus={handleChangeStatus}
        />
      )}

      <ConfirmDialog
        open={!!toCancel}
        title="Cancelar reserva?"
        description={toCancel
          ? `A reserva ${toCancel.confirmationCode ?? `#${toCancel.id}`} de ${toCancel.guestName ?? toCancel.user?.name ?? 'hóspede'} será cancelada. Esta ação não pode ser desfeita.${toCancel.paymentStatus === 'PAID' ? ' Esta reserva já está paga: confirme que o reembolso é tratado.' : ''}`
          : ''}
        confirmLabel="Cancelar reserva"
        destructive
        loading={updateStatus.isPending}
        error={updateStatus.isError ? getErrorMessage(updateStatus.error) : null}
        onConfirm={() => { if (toCancel) applyStatus(toCancel, 'CANCELLED').catch(() => undefined); }}
        onCancel={() => setToCancel(null)}
      />
    </div>
  );
}
