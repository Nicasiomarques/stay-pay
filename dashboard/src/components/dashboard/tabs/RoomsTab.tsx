import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRooms, useCreateRoom, useUpdateRoom, useDeleteRoom } from '@/hooks/useRooms';
import { RoomsTable } from '@/components/dashboard/tables/RoomsTable';
import { RoomModal } from '@/components/dashboard/modals/RoomModal';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Plus } from 'lucide-react';
import { ErrorState } from '@/components/dashboard/common/StateViews';
import { ConfirmDialog } from '@/components/dashboard/common/ConfirmDialog';
import { toast } from '@/components/ui/toaster';
import { getErrorMessage } from '@/lib/api';
import { TableSkeleton } from '@/components/ui/table-skeleton';
import type { Room } from '@/types/api';

export function RoomsTab() {
  const { user } = useAuth();
  const hotelId = user?.role === 'HOTEL_ADMIN' ? user.hotelId : undefined;
  const { data: rooms, isLoading, error, refetch } = useRooms(hotelId || 0);
  const createRoom = useCreateRoom(hotelId || 0);
  const updateRoom = useUpdateRoom(hotelId || 0);
  const deleteRoom = useDeleteRoom(hotelId || 0);

  const [showModal, setShowModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<Room | undefined>();
  const [toDelete, setToDelete] = useState<Room | null>(null);

  if (!hotelId) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quartos</h1>
          <p className="text-gray-500 mt-1">Gira os quartos do hotel</p>
        </div>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-500">Nenhum hotel associado ao seu utilizador.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleEdit = (room: Room) => {
    setSelectedRoom(room);
    setShowModal(true);
  };

  const handleDelete = (room: Room) => {
    deleteRoom.reset();
    setToDelete(room);
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    try {
      await deleteRoom.mutateAsync(toDelete.id);
      toast.success(`Quarto ${toDelete.type} removido.`);
      setToDelete(null);
    } catch {
      // error is shown inside the confirm dialog
    }
  };

  const handleView = (room: Room) => {
    setSelectedRoom(room);
    setShowModal(true);
  };

  const handleSave = async (data: { type: string; price: number; capacity: number }) => {
    try {
      if (selectedRoom) {
        await updateRoom.mutateAsync({ roomId: selectedRoom.id, data });
      } else {
        await createRoom.mutateAsync(data);
      }
      toast.success(selectedRoom ? `Quarto ${data.type} atualizado.` : `Quarto ${data.type} criado.`);
      setShowModal(false);
      setSelectedRoom(undefined);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleClose = () => {
    setShowModal(false);
    setSelectedRoom(undefined);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quartos</h1>
          <p className="text-gray-500 mt-1">Gira os quartos do hotel</p>
        </div>
        <Button onClick={() => setShowModal(true)} className="flex items-center gap-2">
          <Plus size={18} aria-hidden="true" />
          Adicionar quarto
        </Button>
      </div>

      {isLoading ? (
        <Card><TableSkeleton rows={5} columns={5} /></Card>
      ) : error ? (
        <ErrorState error={error} title="Erro ao carregar quartos" onRetry={() => refetch()} />
      ) : (
        <RoomsTable
          rooms={rooms || []}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onView={handleView}
        />
      )}

      <RoomModal
        room={selectedRoom}
        open={showModal}
        onClose={handleClose}
        onSave={handleSave}
        loading={createRoom.isPending || updateRoom.isPending}
      />

      <ConfirmDialog
        open={!!toDelete}
        title="Remover quarto?"
        description={toDelete ? `O quarto "${toDelete.type}" será removido. Esta ação não pode ser desfeita.` : ''}
        confirmLabel="Remover quarto"
        destructive
        loading={deleteRoom.isPending}
        error={deleteRoom.isError ? getErrorMessage(deleteRoom.error) : null}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}