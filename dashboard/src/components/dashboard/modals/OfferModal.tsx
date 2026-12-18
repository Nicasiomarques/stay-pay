import { useState, useEffect } from 'react';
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
import { SearchInput } from '@/components/ui/search-input';
import {
  CheckCircle2,
  Loader2,
  Save,
  Sparkles,
  Calendar,
  Tag,
  DollarSign,
  Percent,
} from 'lucide-react';
import type { Offer, Room, ProductService } from '@/types/api';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/format';
import { getServiceIcon } from './hotel/constants';

export interface OfferFormData {
  title: string;
  description: string;
  originalPrice: number;
  discountPercent: number;
  services: string[];
  roomIds: number[];
  startDate: string;
  endDate: string;
}

interface OfferModalProps {
  offer?: Offer | null;
  open: boolean;
  onClose: () => void;
  onSave: (data: OfferFormData) => Promise<void>;
  loading?: boolean;
  rooms?: Room[];
  services?: ProductService[];
}

export function OfferModal({ offer, open, onClose, onSave, loading, rooms = [], services = [] }: OfferModalProps) {
  const [title, setTitle] = useState(offer?.title || '');
  const [description, setDescription] = useState(offer?.description || '');
  const [originalPrice, setOriginalPrice] = useState(offer?.originalPrice || 0);
  const [discountPercent, setDiscountPercent] = useState(offer?.discountPercent || 0);
  const [selectedServices, setSelectedServices] = useState<string[]>(
    offer?.services?.map(s => typeof s === 'string' ? s : s.name) || []
  );
  const [selectedRoomIds, setSelectedRoomIds] = useState<number[]>([]);
  const [serviceSearch, setServiceSearch] = useState('');
  const [startDate, setStartDate] = useState(offer?.startDate || new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(offer?.endDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);

  useEffect(() => {
    if (offer) {
      setTitle(offer.title);
      setDescription(offer.description || '');
      setOriginalPrice(offer.originalPrice);
      setDiscountPercent(offer.discountPercent);
      setSelectedServices(offer.services?.map(s => typeof s === 'string' ? s : s.name) || []);
      setStartDate(offer.startDate);
      setEndDate(offer.endDate);
    } else {
      setTitle('');
      setDescription('');
      setOriginalPrice(0);
      setDiscountPercent(0);
      setSelectedServices([]);
      setServiceSearch('');
      setStartDate(new Date().toISOString().split('T')[0]);
      setEndDate(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
    }
  }, [offer]);

  const calculatedFinalPrice = originalPrice - (originalPrice * (discountPercent / 100));
  const savings = originalPrice * (discountPercent / 100);

  const handleSubmit = () => {
    onSave({
      title,
      description,
      originalPrice,
      discountPercent,
      services: selectedServices,
      roomIds: selectedRoomIds,
      startDate,
      endDate,
    });
  };

  const toggleService = (serviceName: string) => {
    if (selectedServices.includes(serviceName)) {
      setSelectedServices(selectedServices.filter(s => s !== serviceName));
    } else {
      setSelectedServices([...selectedServices, serviceName]);
    }
  };

  const toggleRoom = (roomId: number) => {
    if (selectedRoomIds.includes(roomId)) {
      setSelectedRoomIds(selectedRoomIds.filter(id => id !== roomId));
    } else {
      setSelectedRoomIds([...selectedRoomIds, roomId]);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="section-icon">
              <Tag className="h-4 w-4" />
            </div>
            {offer ? 'Editar Pacote' : 'Novo Pacote'}
          </DialogTitle>
          <DialogDescription>
            Crie um pacote com produtos, serviços e quartos com desconto especial
          </DialogDescription>
        </DialogHeader>

        <div className="px-8 py-6 space-y-6 overflow-y-auto max-h-[70vh] scrollbar-thin">
          <div className="form-field">
            <Label htmlFor="offer-title" className="form-label">Nome do Pacote *</Label>
            <Input
              id="offer-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Pacote Lua de Mel Premium"
              className="h-11"
            />
          </div>

          <div className="form-field">
            <Label htmlFor="offer-description" className="form-label">Descrição</Label>
            <textarea
              id="offer-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="flex min-h-[80px] w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-3 text-sm ring-offset-background placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary transition-all resize-none"
              placeholder="Descreva o que está incluído no pacote..."
            />
          </div>

          <div className="rounded-xl border border-gray-100 bg-gradient-to-br from-gray-50 to-white p-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <DollarSign className="h-4 w-4 text-emerald-500" />
              Configuração de Preço
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="form-field">
                <Label htmlFor="offer-original-price" className="form-label">Preço Original (AOA) *</Label>
                <Input
                  id="offer-original-price"
                  type="number"
                  value={originalPrice}
                  onChange={(e) => setOriginalPrice(Number(e.target.value))}
                  placeholder="0"
                  className="h-11"
                />
              </div>
              <div className="form-field">
                <Label htmlFor="offer-discount" className="form-label flex items-center gap-1">
                  <Percent className="h-3 w-3" />
                  Desconto
                </Label>
                <Input
                  id="offer-discount"
                  type="number"
                  min="0"
                  max="100"
                  value={discountPercent}
                  onChange={(e) => setDiscountPercent(Number(e.target.value))}
                  placeholder="0"
                  className="h-11"
                />
              </div>
            </div>

            {originalPrice > 0 && discountPercent > 0 && (
              <div className="rounded-lg bg-emerald-50 border border-emerald-100 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-emerald-700">Preço Final</span>
                  <span className="text-2xl font-bold text-emerald-800">
                    {formatCurrency(calculatedFinalPrice)}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-xs text-emerald-600">Economia do cliente</span>
                  <span className="text-sm font-semibold text-emerald-700">
                    {formatCurrency(savings)}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-gray-100 bg-gradient-to-br from-gray-50 to-white p-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <Calendar className="h-4 w-4 text-blue-500" />
              Período da Oferta
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="form-field">
                <Label htmlFor="offer-start" className="form-label">Início</Label>
                <Input
                  id="offer-start"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="h-11"
                />
              </div>
              <div className="form-field">
                <Label htmlFor="offer-end" className="form-label">Término</Label>
                <Input
                  id="offer-end"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="h-11"
                />
              </div>
            </div>
          </div>

          {services.length > 0 && (
            <div className="rounded-xl border border-gray-100 bg-gradient-to-br from-gray-50 to-white p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                  <Sparkles className="h-4 w-4 text-amber-500" />
                  Serviços Incluídos
                </div>
                {selectedServices.length > 0 && (
                  <span className="badge-info">{selectedServices.length} selecionado{selectedServices.length > 1 ? 's' : ''}</span>
                )}
              </div>
              <SearchInput
                value={serviceSearch}
                onChange={setServiceSearch}
                placeholder="Pesquisar serviços..."
              />
              <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1 scrollbar-thin">
                {services
                  .filter((s) => s.name.toLowerCase().includes(serviceSearch.toLowerCase()))
                  .map((service) => {
                    const IconComponent = getServiceIcon(service);
                    const isSelected = selectedServices.includes(service.name);
                    return (
                      <button
                        key={service.id}
                        type="button"
                        onClick={() => toggleService(service.name)}
                        className={cn(
                          "flex items-center gap-3 w-full p-3 rounded-xl border cursor-pointer transition-all duration-200",
                          isSelected
                            ? "border-primary bg-primary/5 shadow-sm shadow-primary/5"
                            : "border-gray-100 hover:border-primary/30 hover:bg-gray-50"
                        )}
                      >
                        {service.imageUrl ? (
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg overflow-hidden border flex-shrink-0">
                            <img
                              src={service.imageUrl}
                              alt={service.name}
                              className="h-full w-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = 'https://placehold.co/100?text=Erro';
                              }}
                            />
                          </div>
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 flex-shrink-0">
                            <IconComponent className="h-5 w-5 text-primary" />
                          </div>
                        )}
                        <span className="flex-1 font-medium text-sm text-left">{service.name}</span>
                        <div className={cn(
                          "flex h-5 w-5 items-center justify-center rounded-md border-2 flex-shrink-0 transition-all",
                          isSelected ? "bg-primary border-primary" : "border-gray-300"
                        )}>
                          {isSelected && (
                            <CheckCircle2 className="h-3 w-3 text-white" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                {serviceSearch && services.filter((s) =>
                  s.name.toLowerCase().includes(serviceSearch.toLowerCase())
                ).length === 0 && (
                  <p className="text-sm text-gray-400 text-center py-4">
                    Nenhum serviço encontrado para &quot;{serviceSearch}&quot;
                  </p>
                )}
              </div>
            </div>
          )}

          {rooms.length > 0 && (
            <div className="rounded-xl border border-gray-100 bg-gradient-to-br from-gray-50 to-white p-5 space-y-4">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                <svg className="h-4 w-4 text-violet-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/></svg>
                Quartos Incluídos
              </div>
              <div className="space-y-2 max-h-[150px] overflow-y-auto scrollbar-thin">
                {rooms.map((room) => (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => toggleRoom(room.id)}
                    className={cn(
                      "flex items-center justify-between w-full p-3 rounded-xl border cursor-pointer transition-all duration-200",
                      selectedRoomIds.includes(room.id)
                        ? "border-primary bg-primary/5 shadow-sm shadow-primary/5"
                        : "border-gray-100 hover:border-primary/30 hover:bg-gray-50"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "flex h-5 w-5 items-center justify-center rounded-md border-2 transition-all",
                        selectedRoomIds.includes(room.id)
                          ? "bg-primary border-primary"
                          : "border-gray-300"
                      )}>
                        {selectedRoomIds.includes(room.id) && (
                          <CheckCircle2 className="h-3 w-3 text-white" />
                        )}
                      </div>
                      <div className="text-left">
                        <p className="font-medium text-sm">{room.type}</p>
                        <p className="text-xs text-gray-400">
                          {room.capacity} hóspede{room.capacity > 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-gray-700">
                      {formatCurrency(room.price)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading} className="h-11">
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={loading || !title || originalPrice <= 0}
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
                {offer ? 'Atualizar Pacote' : 'Criar Pacote'}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}