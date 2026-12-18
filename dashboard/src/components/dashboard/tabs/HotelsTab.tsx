import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useHotels, useHotel, useCreateHotel, useUpdateHotel, useDeleteHotel } from '@/hooks/useHotels';
import { useHotelsFilters, useClientHotelFilter } from '@/hooks/useHotelsFilters';
import { ErrorState } from '@/components/dashboard/common/StateViews';
import { ConfirmDialog } from '@/components/dashboard/common/ConfirmDialog';
import { toast } from '@/components/ui/toaster';
import { getErrorMessage } from '@/lib/api';
import { HotelsTable } from '@/components/dashboard/tables/HotelsTable';
import { HotelModal } from '@/components/dashboard/modals/HotelModal';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import type { Hotel, HotelFormData } from '@/types/api';

/** Only the fields `useHotels` whitelists and `UpsertHotelDto` accepts (rating/reviewCount are server-managed). */
const toWriteInput = (data: HotelFormData) => ({
  name: data.name ?? '',
  description: data.description ?? '',
  location: data.location ?? '',
  images: data.images,
  categories: data.categories,
  offers: data.offers,
});

export function HotelsTab() {
  const { user } = useAuth();

  const hotelFilters = useHotelsFilters();
  const {
    filters,
    dispatch,
    sortBy,
    sortOrder,
    handleSort,
    viewMode,
    setViewMode,
    showMoreFilters,
    setShowMoreFilters,
    hasActiveFilters,
    activeFilterCount,
    clearFilters,
    expandedCategories,
    toggleCategories,
    queryParams,
    needsClientFilter,
  } = hotelFilters;

  const { data: serverData, isLoading, error, refetch } = useHotels(queryParams);
  const serverHotels = serverData?.hotels ?? [];
  const meta = serverData?.meta ?? null;
  const { allAmenities, clientFilteredHotels } = useClientHotelFilter(serverHotels, hotelFilters);

  const displayHotels = needsClientFilter ? clientFilteredHotels : serverHotels;

  const totalResults = meta?.total ?? displayHotels.length;
  const totalPages = meta?.totalPages ?? Math.ceil(displayHotels.length / 10);

  const createHotel = useCreateHotel();
  const updateHotel = useUpdateHotel();
  const deleteHotel = useDeleteHotel();

  const [showModal, setShowModal] = useState(false);
  const [selectedHotelId, setSelectedHotelId] = useState<number | null>(null);
  const [toDelete, setToDelete] = useState<Hotel | null>(null);

  const shouldFetchHotel = showModal && selectedHotelId !== null;
  const { data: editingHotel } = useHotel(selectedHotelId ?? 0, !shouldFetchHotel);

  const handleEdit = (hotel: Hotel) => {
    setSelectedHotelId(hotel.id);
    setShowModal(true);
  };

  const handleDelete = (hotel: Hotel) => {
    deleteHotel.reset();
    setToDelete(hotel);
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    try {
      await deleteHotel.mutateAsync(toDelete.id);
      toast.success(`Hotel ${toDelete.name} removido.`);
      setToDelete(null);
    } catch {
      // error is shown inside the confirm dialog
    }
  };

  const handleView = (hotel: Hotel) => {
    setSelectedHotelId(hotel.id);
    setShowModal(true);
  };

  const handleSave = async (data: HotelFormData) => {
    try {
      if (selectedHotelId) {
        await updateHotel.mutateAsync({ id: selectedHotelId, data: toWriteInput(data) });
        toast.success(data.name ? `Hotel ${data.name} atualizado.` : 'Hotel atualizado.');
      } else {
        await createHotel.mutateAsync(toWriteInput(data));
        toast.success(data.name ? `Hotel ${data.name} criado.` : 'Hotel criado.');
      }
      setShowModal(false);
      setSelectedHotelId(null);
    } catch (err) {
      // Keep the modal open so nothing typed is lost
      toast.error(getErrorMessage(err));
    }
  };

  const handleClose = () => {
    setShowModal(false);
    setSelectedHotelId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Hotéis</h1>
          <p className="text-gray-600 mt-1">Gira os hotéis da plataforma</p>
        </div>
        {user?.role === 'SUPERUSER' && (
          <Button onClick={() => setShowModal(true)} className="flex items-center gap-2">
            <Plus size={18} aria-hidden="true" />
            Adicionar hotel
          </Button>
        )}
      </div>

      {error && !serverData ? (
        <ErrorState error={error} title="Erro ao carregar hotéis" onRetry={() => refetch()} />
      ) : (
      <HotelsTable
        hotels={displayHotels}
        isLoading={isLoading}
        totalResults={totalResults}
        totalPages={totalPages}
        currentPage={filters.page}
        filters={filters}
        dispatch={dispatch}
        sortBy={sortBy}
        sortOrder={sortOrder}
        handleSort={handleSort}
        viewMode={viewMode}
        setViewMode={setViewMode}
        showMoreFilters={showMoreFilters}
        setShowMoreFilters={setShowMoreFilters}
        hasActiveFilters={hasActiveFilters}
        activeFilterCount={activeFilterCount}
        clearFilters={clearFilters}
        expandedCategories={expandedCategories}
        toggleCategories={toggleCategories}
        allAmenities={allAmenities}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onView={handleView}
        onCreate={user?.role === 'SUPERUSER' ? () => setShowModal(true) : undefined}
      />
      )}

      <HotelModal
        hotel={editingHotel}
        open={showModal}
        onClose={handleClose}
        onSave={handleSave}
        loading={createHotel.isPending || updateHotel.isPending}
      />

      <ConfirmDialog
        open={!!toDelete}
        title="Remover hotel?"
        description={
          toDelete
            ? `O hotel ${toDelete.name} será removido da plataforma. Esta ação não pode ser desfeita.`
            : ''
        }
        confirmLabel="Remover hotel"
        destructive
        loading={deleteHotel.isPending}
        error={deleteHotel.isError ? getErrorMessage(deleteHotel.error) : null}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}