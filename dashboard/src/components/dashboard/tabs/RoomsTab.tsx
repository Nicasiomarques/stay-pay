import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRooms, useCreateRoom, useUpdateRoom, useDeleteRoom } from '@/hooks/useRooms';
import { RoomsTable } from '@/components/dashboard/tables/RoomsTable';
import { RoomModal } from '@/components/dashboard/modals/RoomModal';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Plus } from 'lucide-react';
import type { Room } from '@/types/api';

export function RoomsTab() {
  const { user } = useAuth();
  const hotelId = user?.role === 'HOTEL_ADMIN' ? user.hotelId : undefined;
  const { data: rooms, isLoading } = useRooms(hotelId || 0);
  const createRoom = useCreateRoom(hotelId || 0);
  const updateRoom = useUpdateRoom(hotelId || 0);
  const deleteRoom = useDeleteRoom(hotelId || 0);

  const [showModal, setShowModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<Room | undefined>();

  if (!hotelId) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quartos</h1>
          <p className="text-gray-500 mt-1">Gerencie os quartos do hotel</p>
        </div>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-500">Nenhum hotel associado ao seu usuário.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleEdit = (room: Room) => {
    setSelectedRoom(room);
    setShowModal(true);
  };

  const handleDelete = async (room: Room) => {
    if (confirm(`Tem certeza que deseja remover o quarto "${room.type}"?`)) {
      await deleteRoom.mutateAsync(room.id);
    }
  };

  const handleView = (room: Room) => {
    setSelectedRoom(room);
    setShowModal(true);
  };

  const handleSave = async (data: { type: string; price: number; capacity: number }) => {
    if (selectedRoom) {
      await updateRoom.mutateAsync({ roomId: selectedRoom.id, data });
    } else {
      await createRoom.mutateAsync(data);
    }
    setShowModal(false);
    setSelectedRoom(undefined);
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
          <p className="text-gray-500 mt-1">Gerencie os quartos do hotel</p>
        </div>
        <Button onClick={() => setShowModal(true)} className="flex items-center gap-2">
          <Plus size={18} />
          Adicionar Quarto
        </Button>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="pt-6">
            <div className="h-64 bg-gray-200 animate-pulse rounded-lg" />
          </CardContent>
        </Card>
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
    </div>
  );
}