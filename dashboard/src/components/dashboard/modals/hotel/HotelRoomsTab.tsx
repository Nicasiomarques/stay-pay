import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Plus, Minus, Pencil, Trash2, DoorOpen, CheckCircle2,
  AlertCircle, Loader2, Save, ArrowLeft, Lightbulb,
} from 'lucide-react';
import { useRooms, useCreateRoom, useUpdateRoom, useDeleteRoom } from '@/hooks/useRooms';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/format';
import { getErrorMessage } from '@/lib/api';
import { toast } from '@/components/ui/toaster';
import { ConfirmDialog } from '@/components/dashboard/common/ConfirmDialog';
import { ROOM_TYPES } from './constants';
import type { Room } from '@/types/api';

const roomSchema = z.object({
  type: z.string().min(2, 'Tipo deve ter pelo menos 2 caracteres'),
  price: z.number().min(0, 'Preço deve ser positivo'),
  capacity: z.number().min(1, 'Capacidade deve ser pelo menos 1').max(20, 'Máximo 20 hóspedes'),
});

type RoomFormData = z.infer<typeof roomSchema>;

interface HotelRoomsTabProps {
  hotelId: number;
}

export function HotelRoomsTab({ hotelId }: HotelRoomsTabProps) {
  const [editingRoom, setEditingRoom] = useState<Room | undefined>(undefined);
  const [isRoomFormOpen, setIsRoomFormOpen] = useState(false);
  const [roomFormCapacity, setRoomFormCapacity] = useState(2);
  const [roomFormSelectedType, setRoomFormSelectedType] = useState('');
  const [roomToDelete, setRoomToDelete] = useState<Room | null>(null);

  const { data: rooms, isLoading: roomsLoading } = useRooms(hotelId);
  const createRoom = useCreateRoom(hotelId);
  const updateRoom = useUpdateRoom(hotelId);
  const deleteRoom = useDeleteRoom(hotelId);

  const {
    register: registerRoom,
    handleSubmit: handleSubmitRoom,
    reset: resetRoom,
    setValue: setRoomValue,
    watch: watchRoom,
    formState: { errors: roomErrors, isValid: roomIsValid },
  } = useForm<RoomFormData>({
    resolver: zodResolver(roomSchema),
    mode: 'onChange',
    defaultValues: { type: '', price: 0, capacity: 2 },
  });

  const roomWatchedValues = watchRoom();
  const roomSuggestedPrice = ROOM_TYPES.find(t => t.value === roomFormSelectedType)?.suggestedPrice;
  const showRoomPriceSuggestion = !editingRoom && roomFormSelectedType && roomFormSelectedType !== 'custom' && roomWatchedValues.price === 0 && roomSuggestedPrice;

  const openRoomForm = (room?: Room) => {
    setEditingRoom(room);
    setIsRoomFormOpen(true);
    if (room) {
      const matchingType = ROOM_TYPES.find(t => room.type.toLowerCase().includes(t.label.toLowerCase()));
      setRoomFormSelectedType(matchingType?.value || 'custom');
      setRoomFormCapacity(room.capacity);
      resetRoom({ type: room.type, price: room.price, capacity: room.capacity });
    } else {
      setRoomFormSelectedType('');
      setRoomFormCapacity(2);
      resetRoom({ type: '', price: 0, capacity: 2 });
    }
  };

  const closeRoomForm = () => { setIsRoomFormOpen(false); setEditingRoom(undefined); };

  const onSaveRoom = async (data: RoomFormData) => {
    try {
      if (editingRoom) { await updateRoom.mutateAsync({ roomId: editingRoom.id, data }); }
      else { await createRoom.mutateAsync(data); }
      toast.success(editingRoom ? `Quarto ${data.type} atualizado.` : `Quarto ${data.type} criado.`);
      closeRoomForm();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleRoomTypeSelect = (typeValue: string) => {
    const roomType = ROOM_TYPES.find(t => t.value === typeValue);
    setRoomFormSelectedType(typeValue);
    setRoomValue('type', roomType?.label || '', { shouldValidate: true });
    if (roomType?.suggestedPrice && !editingRoom) {
      setRoomValue('price', roomType.suggestedPrice, { shouldValidate: true });
    }
  };

  const handleDeleteRoom = (room: Room) => {
    deleteRoom.reset();
    setRoomToDelete(room);
  };

  const confirmDeleteRoom = async () => {
    if (!roomToDelete) return;
    try {
      await deleteRoom.mutateAsync(roomToDelete.id);
      toast.success(`Quarto ${roomToDelete.type} removido.`);
      setRoomToDelete(null);
    } catch {
      // error is shown inside the confirm dialog
    }
  };

  return (
    <div className="space-y-6">
      {isRoomFormOpen ? (
        <div className="space-y-6" style={{ animation: 'fadeIn 0.2s ease-out' }}>
          <div className="flex items-center gap-3">
            <button type="button" onClick={closeRoomForm} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors">
              <ArrowLeft className="h-4 w-4" />Voltar à lista
            </button>
          </div>
          <div className="rounded-xl border border-gray-100 bg-gradient-to-br from-white to-gray-50/50 p-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-100 text-xs font-semibold text-indigo-600">1</span>
              Tipo de Quarto
            </div>
            <div className="grid grid-cols-3 gap-2">
              {ROOM_TYPES.map((type) => {
                const TypeIcon = type.icon;
                return (
                <button key={type.value} type="button" onClick={() => handleRoomTypeSelect(type.value)}
                  className={cn("flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all duration-200",
                    roomFormSelectedType === type.value ? "border-primary bg-primary/5 shadow-sm shadow-primary/10" : "border-gray-100 hover:border-gray-200 hover:bg-gray-50")}>
                  <TypeIcon className={cn("h-6 w-6 mb-1", roomFormSelectedType === type.value ? "text-primary" : "text-gray-400")} />
                  <span className={cn("text-xs font-medium", roomFormSelectedType === type.value ? "text-primary" : "text-gray-500")}>{type.label}</span>
                </button>
                );
              })}
            </div>
          </div>
          <div className="rounded-xl border border-gray-100 bg-gradient-to-br from-white to-gray-50/50 p-5 space-y-5">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-100 text-xs font-semibold text-indigo-600">2</span>
              Detalhes
            </div>
            <div className="form-field">
              <Label htmlFor="room-type" className="form-label">Nome do Tipo *</Label>
              <div className="relative">
                <Input id="room-type" placeholder="Ex: Standard, Deluxe, Suite" {...registerRoom('type')} disabled={createRoom.isPending || updateRoom.isPending}
                  className={cn("h-11", roomErrors.type && 'border-red-300 focus:border-red-500 focus:ring-red-500/20')} />
                {roomErrors.type && <AlertCircle className="absolute right-3 top-3.5 h-4 w-4 text-red-500" />}
              </div>
              {roomErrors.type && <p className="form-error mt-1"><AlertCircle className="h-3 w-3" />{roomErrors.type.message}</p>}
            </div>
            <div className="form-field">
              <Label htmlFor="room-price" className="form-label">Preço por Noite (AOA) *</Label>
              <div className="relative">
                <Input id="room-price" type="number" min="0" step="100" placeholder="0" {...registerRoom('price', { valueAsNumber: true })} disabled={createRoom.isPending || updateRoom.isPending}
                  className={cn("h-11", roomErrors.price && 'border-red-300 focus:border-red-500 focus:ring-red-500/20',
                    !roomErrors.price && roomWatchedValues.price > 0 && 'border-emerald-300 focus:border-emerald-500 focus:ring-emerald-500/20')} />
                {roomWatchedValues.price > 0 && !roomErrors.price && <CheckCircle2 className="absolute right-3 top-3.5 h-4 w-4 text-emerald-500" />}
              </div>
              {roomErrors.price && <p className="form-error mt-1"><AlertCircle className="h-3 w-3" />{roomErrors.price.message}</p>}
              {showRoomPriceSuggestion && (
                <p className="text-sm text-amber-600 flex items-center gap-1.5 mt-1.5 bg-amber-50 px-3 py-1.5 rounded-lg">
                <Lightbulb className="h-4 w-4" />Preço sugerido: {formatCurrency(roomSuggestedPrice!)}
              </p>
              )}
            </div>
            <div className="form-field">
              <Label className="form-label">Capacidade (hóspedes) *</Label>
              <div className="flex items-center gap-3">
                <Button type="button" variant="outline" size="icon" onClick={() => { const v = Math.max(1, roomFormCapacity - 1); setRoomFormCapacity(v); setRoomValue('capacity', v, { shouldValidate: true }); }} disabled={createRoom.isPending || updateRoom.isPending || roomFormCapacity <= 1} className="h-11 w-11 rounded-xl" aria-label="Diminuir capacidade"><Minus className="h-4 w-4" aria-hidden="true" /></Button>
                <Input id="room-capacity" type="number" min="1" max="20" value={roomFormCapacity}
                  onChange={(e) => { const val = Math.max(1, Math.min(20, parseInt(e.target.value) || 1)); setRoomFormCapacity(val); setRoomValue('capacity', val, { shouldValidate: true }); }}
                  disabled={createRoom.isPending || updateRoom.isPending} className="text-center text-lg font-semibold w-20 h-11" />
                <Button type="button" variant="outline" size="icon" onClick={() => { const v = Math.min(20, roomFormCapacity + 1); setRoomFormCapacity(v); setRoomValue('capacity', v, { shouldValidate: true }); }} disabled={createRoom.isPending || updateRoom.isPending || roomFormCapacity >= 20} className="h-11 w-11 rounded-xl" aria-label="Aumentar capacidade"><Plus className="h-4 w-4" aria-hidden="true" /></Button>
              </div>
              {roomErrors.capacity && <p className="form-error mt-1"><AlertCircle className="h-3 w-3" />{roomErrors.capacity.message}</p>}
              <p className="form-hint mt-1">Min: 1 | Max: 20 hóspedes</p>
            </div>
          </div>
          {roomWatchedValues.type && (
            <div className="preview-card">
              <p className="text-xs text-primary/60 mb-3 font-medium uppercase tracking-wider">Pré-visualização</p>
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 bg-white rounded-xl flex items-center justify-center shadow-sm border border-primary/10"><DoorOpen className="h-7 w-7 text-primary" /></div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-900 text-lg">{roomWatchedValues.type || 'Tipo do Quarto'}</p>
                  <p className="text-sm text-gray-500">{roomFormCapacity} hóspede{roomFormCapacity > 1 ? 's' : ''} • {formatCurrency(roomWatchedValues.price || 0)}/noite</p>
                </div>
              </div>
            </div>
          )}
          <div className="flex gap-3">
            <Button type="button" variant="outline" onClick={closeRoomForm} className="h-11 flex-1">Cancelar</Button>
            <Button type="button" onClick={handleSubmitRoom(onSaveRoom)} disabled={createRoom.isPending || updateRoom.isPending || !roomIsValid} className="h-11 flex-1 gap-2">
              {createRoom.isPending || updateRoom.isPending ? (<><Loader2 className="h-4 w-4 animate-spin" />Salvando...</>) : (<><Save className="h-4 w-4" />{editingRoom ? 'Atualizar Quarto' : 'Criar Quarto'}</>)}
            </Button>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-gray-100 bg-gradient-to-br from-white to-gray-50/50 p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-700"><DoorOpen className="h-4 w-4 text-indigo-500" />Quartos do Hotel</div>
            <Button size="sm" onClick={() => openRoomForm()} className="gap-2 h-9"><Plus className="h-3.5 w-3.5" />Adicionar Quarto</Button>
          </div>
          {roomsLoading ? (
            <div className="py-8 text-center"><div className="h-8 w-8 mx-auto border-4 border-primary border-t-transparent rounded-full animate-spin" /><p className="mt-3 text-sm text-gray-500">A carregar...</p></div>
          ) : rooms && rooms.length > 0 ? (
            <div className="space-y-3">
              {rooms.map((room) => (
                <div key={room.id} className="flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:shadow-sm transition-all group">
                  <div className="flex items-center gap-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50"><DoorOpen className="h-5 w-5 text-indigo-500" /></div>
                    <div>
                      <p className="font-semibold text-gray-900">{room.type}</p>
                      <p className="text-sm text-gray-400">{room.capacity} hóspede{room.capacity > 1 ? 's' : ''} • {formatCurrency(room.price)}/noite</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 group-focus-within:opacity-100 transition-opacity">
                    <button type="button" onClick={() => openRoomForm(room)} className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-primary transition-colors" aria-label={`Editar quarto ${room.type}`}><Pencil className="h-4 w-4" aria-hidden="true" /></button>
                    <button type="button" onClick={() => handleDeleteRoom(room)} className="p-2 rounded-lg hover:bg-red-50 text-gray-500 hover:text-red-600 transition-colors" aria-label={`Remover quarto ${room.type}`}><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state"><DoorOpen className="empty-state-icon" /><p className="empty-state-text">Ainda não há quartos registados.</p><Button className="mt-4 gap-2" onClick={() => openRoomForm()}><Plus className="h-4 w-4" aria-hidden="true" />Adicionar primeiro quarto</Button></div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={!!roomToDelete}
        title="Remover quarto?"
        description={roomToDelete ? `O quarto "${roomToDelete.type}" será removido deste hotel. Esta ação não pode ser desfeita.` : ''}
        confirmLabel="Remover quarto"
        destructive
        loading={deleteRoom.isPending}
        error={deleteRoom.isError ? getErrorMessage(deleteRoom.error) : null}
        onConfirm={confirmDeleteRoom}
        onCancel={() => setRoomToDelete(null)}
      />
    </div>
  );
}