import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useHotels, useHotel, useCreateHotel, useUpdateHotel, useDeleteHotel } from '@/hooks/useHotels';
import { useHotelsFilters } from '@/hooks/useHotelsFilters';
import { HotelsTable } from '@/components/dashboard/tables/HotelsTable';
import { HotelModal } from '@/components/dashboard/modals/HotelModal';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import type { Hotel, HotelFormData } from '@/types/api';

export function HotelsTab() {
  const { user } = useAuth();

  const { data: serverData, isLoading } = useHotels(undefined);
  const serverHotels = serverData?.hotels ?? [];
  const meta = serverData?.meta ?? null;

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
    allAmenities,
    queryParams,
    clientFilteredHotels,
    needsClientFilter,
  } = useHotelsFilters(serverHotels);

  const displayHotels = hasActiveFilters
    ? clientFilteredHotels
    : serverHotels;

  const totalResults = meta?.total ?? displayHotels.length;
  const totalPages = meta?.totalPages ?? Math.ceil(displayHotels.length / 10);

  const createHotel = useCreateHotel();
  const updateHotel = useUpdateHotel();
  const deleteHotel = useDeleteHotel();

  const [showModal, setShowModal] = useState(false);
  const [selectedHotelId, setSelectedHotelId] = useState<number | null>(null);

  const shouldFetchHotel = showModal && selectedHotelId !== null;
  const { data: editingHotel } = useHotel(selectedHotelId ?? 0, !shouldFetchHotel);

  const handleEdit = (hotel: Hotel) => {
    setSelectedHotelId(hotel.id);
    setShowModal(true);
  };

  const handleDelete = async (hotel: Hotel) => {
    if (confirm(`Tem certeza que deseja remover ${hotel.name}?`)) {
      await deleteHotel.mutateAsync(hotel.id);
    }
  };

  const handleView = (hotel: Hotel) => {
    setSelectedHotelId(hotel.id);
    setShowModal(true);
  };

  const handleSave = async (data: HotelFormData) => {
    if (selectedHotelId) {
      await updateHotel.mutateAsync({ id: selectedHotelId, data });
    } else {
      await createHotel.mutateAsync({
        name: data.name || '',
        description: data.description || '',
        location: data.location || '',
        amenities: data.amenities || [],
        images: data.images,
        rating: data.rating || 0,
      });
    }
    setShowModal(false);
    setSelectedHotelId(null);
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
          <p className="text-gray-500 mt-1">Gerencie os hotéis da plataforma</p>
        </div>
        {user?.role === 'SUPERUSER' && (
          <Button onClick={() => setShowModal(true)} className="flex items-center gap-2">
            <Plus size={18} />
            Adicionar Hotel
          </Button>
        )}
      </div>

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

      <HotelModal
        hotel={editingHotel}
        open={showModal}
        onClose={handleClose}
        onSave={handleSave}
        loading={createHotel.isPending || updateHotel.isPending}
      />
    </div>
  );
}