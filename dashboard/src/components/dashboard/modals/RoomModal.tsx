import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CheckCircle2, AlertCircle, Loader2, Save, DoorOpen, Minus, Plus, Lightbulb } from 'lucide-react';
import type { Room } from '@/types/api';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/format';
import { ROOM_TYPES } from './hotel/constants';

const roomSchema = z.object({
  type: z.string().min(2, 'Tipo deve ter pelo menos 2 caracteres'),
  price: z.number().min(0, 'Preço deve ser positivo'),
  capacity: z.number().min(1, 'Capacidade deve ser pelo menos 1').max(20, 'Máximo 20 hóspedes'),
});

type RoomFormData = z.infer<typeof roomSchema>;

interface RoomModalProps {
  room?: Room;
  open: boolean;
  onClose: () => void;
  onSave: (data: RoomFormData) => Promise<void>;
  loading?: boolean;
}

export function RoomModal({ room, open, onClose, onSave, loading }: RoomModalProps) {
  const [selectedType, setSelectedType] = useState<string>('');
  const [capacity, setCapacity] = useState(2);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isValid },
  } = useForm<RoomFormData>({
    resolver: zodResolver(roomSchema),
    mode: 'onChange',
    defaultValues: {
      type: '',
      price: 0,
      capacity: 2,
    },
  });

  const watchedValues = watch();

  useEffect(() => {
    if (room) {
      const matchingType = ROOM_TYPES.find(t =>
        room.type.toLowerCase().includes(t.label.toLowerCase())
      );
      setSelectedType(matchingType?.value || 'custom');
      setCapacity(room.capacity);
      reset({
        type: room.type,
        price: room.price,
        capacity: room.capacity,
      });
    } else {
      setSelectedType('');
      setCapacity(2);
      reset({ type: '', price: 0, capacity: 2 });
    }
  }, [room, reset]);

  const handleTypeSelect = (typeValue: string) => {
    const roomType = ROOM_TYPES.find(t => t.value === typeValue);
    setSelectedType(typeValue);
    setValue('type', roomType?.label || '', { shouldValidate: true });
    if (roomType?.suggestedPrice && !room) {
      setValue('price', roomType.suggestedPrice, { shouldValidate: true });
    }
  };

  const handleCapacityChange = (delta: number) => {
    const newValue = Math.max(1, Math.min(20, capacity + delta));
    setCapacity(newValue);
    setValue('capacity', newValue, { shouldValidate: true });
  };

  const onSubmit = async (data: RoomFormData) => {
    await onSave(data);
  };

  const suggestedPrice = ROOM_TYPES.find(t => t.value === selectedType)?.suggestedPrice;
  const showPriceSuggestion = !room && selectedType && selectedType !== 'custom' &&
    watchedValues.price === 0 && suggestedPrice;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50">
              <DoorOpen className="h-5 w-5 text-indigo-500" />
            </div>
            <div>
              <div>{room ? 'Editar Quarto' : 'Novo Quarto'}</div>
              <DialogDescription className="mt-0.5">
                {room ? 'Atualize as informações do quarto' : 'Preencha as informações para criar um novo quarto'}
              </DialogDescription>
            </div>
          </DialogTitle>
        </DialogHeader>

        <form id="room-form" onSubmit={handleSubmit(onSubmit)}>
          <div className="px-8 py-6 space-y-6 overflow-y-auto max-h-[70vh] scrollbar-thin">
            <div className="rounded-xl border border-gray-100 bg-gradient-to-br from-white to-gray-50/50 p-5 space-y-4">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-100 text-xs">1</span>
                Tipo de Quarto
              </div>
              <div className="grid grid-cols-3 gap-2">
                {ROOM_TYPES.map((type) => {
                  const TypeIcon = type.icon;
                  return (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => handleTypeSelect(type.value)}
                    className={cn(
                      "flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all duration-200",
                      selectedType === type.value
                        ? "border-primary bg-primary/5 shadow-sm shadow-primary/10"
                        : "border-gray-100 hover:border-gray-200 hover:bg-gray-50"
                    )}
                  >
                    <TypeIcon className={cn("h-6 w-6 mb-1", selectedType === type.value ? "text-primary" : "text-gray-400")} />
                    <span className={cn(
                      "text-xs font-medium",
                      selectedType === type.value ? "text-primary" : "text-gray-500"
                    )}>{type.label}</span>
                  </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-gray-100 bg-gradient-to-br from-white to-gray-50/50 p-5 space-y-5">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-100 text-xs">2</span>
                Detalhes
              </div>

              <div className="form-field">
                <Label htmlFor="type" className="form-label">Nome do Tipo *</Label>
                <div className="relative">
                  <Input
                    id="type"
                    placeholder="Ex: Standard, Deluxe, Suite"
                    {...register('type')}
                    disabled={loading}
                    className={cn(
                      "h-11",
                      errors.type && 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                    )}
                  />
                  {errors.type && (
                    <AlertCircle className="absolute right-3 top-3.5 h-4 w-4 text-red-500" />
                  )}
                </div>
                {errors.type && (
                  <p className="form-error mt-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.type.message}
                  </p>
                )}
              </div>

              <div className="form-field">
                <Label htmlFor="price" className="form-label">Preço por Noite (AOA) *</Label>
                <div className="relative">
                  <Input
                    id="price"
                    type="number"
                    min="0"
                    step="100"
                    placeholder="0"
                    {...register('price', { valueAsNumber: true })}
                    disabled={loading}
                    className={cn(
                      "h-11",
                      errors.price && 'border-red-300 focus:border-red-500 focus:ring-red-500/20',
                      !errors.price && watchedValues.price > 0 && 'border-emerald-300 focus:border-emerald-500 focus:ring-emerald-500/20'
                    )}
                  />
                  {watchedValues.price > 0 && !errors.price && (
                    <CheckCircle2 className="absolute right-3 top-3.5 h-4 w-4 text-emerald-500" />
                  )}
                </div>
                {errors.price && (
                  <p className="form-error mt-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.price.message}
                  </p>
                )}
                {showPriceSuggestion && (
                  <p className="text-sm text-amber-600 flex items-center gap-1.5 mt-1.5 bg-amber-50 px-3 py-1.5 rounded-lg">
                    <Lightbulb className="h-4 w-4" />
                    Preço sugerido para este tipo: {formatCurrency(suggestedPrice!)}
                  </p>
                )}
              </div>

              <div className="form-field">
                <Label className="form-label">Capacidade (hóspedes) *</Label>
                <div className="flex items-center gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => handleCapacityChange(-1)}
                    disabled={loading || capacity <= 1}
                    className="h-11 w-11 rounded-xl"
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <div className="flex-1 flex items-center justify-center">
                    <Input
                      id="capacity"
                      type="number"
                      min="1"
                      max="20"
                      value={capacity}
                      onChange={(e) => {
                        const val = parseInt(e.target.value) || 1;
                        setCapacity(Math.max(1, Math.min(20, val)));
                        setValue('capacity', Math.max(1, Math.min(20, val)), { shouldValidate: true });
                      }}
                      disabled={loading}
                      className={cn(
                        "text-center text-lg font-semibold w-20 h-11",
                        errors.capacity && 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                      )}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => handleCapacityChange(1)}
                    disabled={loading || capacity >= 20}
                    className="h-11 w-11 rounded-xl"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                {errors.capacity && (
                  <p className="form-error mt-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.capacity.message}
                  </p>
                )}
                <p className="form-hint mt-1">Min: 1 | Max: 20 hóspedes</p>
              </div>
            </div>

            {watchedValues.type && (
              <div className="preview-card">
                <p className="text-xs text-primary/60 mb-3 font-medium uppercase tracking-wider">Pré-visualização</p>
                <div className="flex items-center gap-4">
                  <div className="h-14 w-14 bg-white rounded-xl flex items-center justify-center shadow-sm border border-primary/10">
                    <DoorOpen className="h-7 w-7 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900 text-lg">
                      {watchedValues.type || 'Tipo do Quarto'}
                    </p>
                    <p className="text-sm text-gray-500">
                      {capacity} hóspede{capacity > 1 ? 's' : ''} • {formatCurrency(watchedValues.price || 0)}/noite
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </form>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading} className="h-11">
            Cancelar
          </Button>
          <Button
            form="room-form"
            type="submit"
            disabled={loading || !isValid}
            className="h-11 gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Salvando...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                {room ? 'Atualizar' : 'Criar Quarto'}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}