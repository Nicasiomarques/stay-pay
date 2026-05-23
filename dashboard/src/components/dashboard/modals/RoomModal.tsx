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
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle2, AlertCircle, Loader2, Save, DoorOpen, Minus, Plus } from 'lucide-react';
import type { Room } from '@/types/api';
import { cn } from '@/lib/utils';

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

const ROOM_TYPES = [
  { value: 'standard', label: 'Standard', icon: '🛏️', suggestedPrice: 15000 },
  { value: 'deluxe', label: 'Deluxe', icon: '✨', suggestedPrice: 25000 },
  { value: 'suite', label: 'Suite', icon: '🌟', suggestedPrice: 40000 },
  { value: 'presidential', label: 'Presidential', icon: '👑', suggestedPrice: 80000 },
  { value: 'family', label: 'Familiar', icon: '👨‍👩‍👧‍👦', suggestedPrice: 30000 },
  { value: 'couple', label: 'Casal', icon: '💑', suggestedPrice: 20000 },
];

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
      // Find matching type or set custom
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
      reset({
        type: '',
        price: 0,
        capacity: 2,
      });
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
          <DialogTitle className="flex items-center gap-2">
            {room ? 'Editar Quarto' : 'Novo Quarto'}
            {loading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
          </DialogTitle>
          <DialogDescription>
            {room
              ? 'Atualize as informações do quarto'
              : 'Preencha as informações para criar um novo quarto'}
          </DialogDescription>
        </DialogHeader>

        <form id="room-form" onSubmit={handleSubmit(onSubmit)}>
          <Card>
            <CardContent className="pt-6 space-y-5">
              {/* Room Type Selection */}
              <div className="space-y-2">
                <Label>Tipo de Quarto</Label>
                <div className="grid grid-cols-3 gap-2">
                  {ROOM_TYPES.map((type) => (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() => handleTypeSelect(type.value)}
                      className={cn(
                        "flex flex-col items-center justify-center p-3 rounded-lg border-2 transition-all",
                        selectedType === type.value
                          ? "border-primary bg-primary/5"
                          : "border-gray-200 hover:border-gray-300"
                      )}
                    >
                      <span className="text-2xl mb-1">{type.icon}</span>
                      <span className="text-xs font-medium">{type.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Type Input */}
              <div className="space-y-2">
                <Label htmlFor="type">Nome do Tipo *</Label>
                <div className="relative">
                  <Input
                    id="type"
                    placeholder="Ex: Standard, Deluxe, Suite"
                    {...register('type')}
                    disabled={loading}
                    className={cn(
                      errors.type && 'border-red-500 focus:border-red-500'
                    )}
                  />
                  {errors.type && (
                    <AlertCircle className="absolute right-3 top-3 h-4 w-4 text-red-500" />
                  )}
                </div>
                {errors.type && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.type.message}
                  </p>
                )}
              </div>

              {/* Price Input */}
              <div className="space-y-2">
                <Label htmlFor="price">Preço por Noite (AOA) *</Label>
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
                      errors.price && 'border-red-500 focus:border-red-500',
                      !errors.price && watchedValues.price > 0 && 'border-green-500'
                    )}
                  />
                  {watchedValues.price > 0 && !errors.price && (
                    <CheckCircle2 className="absolute right-3 top-3 h-4 w-4 text-green-500" />
                  )}
                </div>
                {errors.price && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.price.message}
                  </p>
                )}
                {showPriceSuggestion && (
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    💡 Preço sugerido para este tipo: {new Intl.NumberFormat('pt-AO').format(suggestedPrice!)} AOA
                  </p>
                )}
              </div>

              {/* Capacity with Stepper */}
              <div className="space-y-2">
                <Label htmlFor="capacity">Capacidade (hóspedes) *</Label>
                <div className="flex items-center gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => handleCapacityChange(-1)}
                    disabled={loading || capacity <= 1}
                    className="h-10 w-10"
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
                        "text-center text-lg font-semibold w-20",
                        errors.capacity && 'border-red-500 focus:border-red-500'
                      )}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => handleCapacityChange(1)}
                    disabled={loading || capacity >= 20}
                    className="h-10 w-10"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                {errors.capacity && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.capacity.message}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  Min: 1 hóspede | Max: 20 hóspedes
                </p>
              </div>

              {/* Preview */}
              <div className="p-4 bg-gradient-to-r from-primary/5 to-primary/10 rounded-lg border border-primary/20">
                <p className="text-xs text-muted-foreground mb-2">Preview</p>
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 bg-primary/20 rounded-lg flex items-center justify-center">
                    <DoorOpen className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">
                      {watchedValues.type || 'Tipo do Quarto'}
                    </p>
                    <p className="text-sm text-gray-600">
                      {capacity} hóspede{capacity > 1 ? 's' : ''} • {new Intl.NumberFormat('pt-AO', { 
                        style: 'currency', 
                        currency: 'AOA',
                        maximumFractionDigits: 0 
                      }).format(watchedValues.price || 0)} /noite
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </form>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button
            form="room-form"
            type="submit"
            disabled={loading || !isValid}
            className="gap-2"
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