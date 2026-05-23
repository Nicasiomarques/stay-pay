import { useState, useEffect, useCallback, useRef } from 'react';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SearchInput } from '@/components/ui/search-input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import {
  Plus, 
  Image as ImageIcon, 
  X, 
  Pencil, 
  Trash2, 
  DoorOpen,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Save,
  AlertTriangle,
  Wifi,
  Car,
  Waves,
  Dumbbell,
  UtensilsCrossed,
  Wine,
  Sparkles,
  Wind,
  Tv,
  Refrigerator,
  Bell,
  Clock,
  Shirt,
  Briefcase,
  Users,
  Tag,
  Percent,
  Package,
  Star,
  Package2,
  Receipt,
  ShoppingBag,
  BedDouble,
  SparkleIcon,
  TagIcon
} from 'lucide-react';
import type { Hotel, Room, ProductService, Offer } from '@/types/api';
import { useRooms, useCreateRoom, useUpdateRoom, useDeleteRoom } from '@/hooks/useRooms';
import { useProductServices, useCreateProductService, useDeleteProductService } from '@/hooks/useProductServices';
import { RoomModal } from './RoomModal';
import { cn } from '@/lib/utils';

const hotelInfoSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  description: z.string().min(10, 'Descrição deve ter pelo menos 10 caracteres'),
  location: z.string().min(2, 'Localização deve ter pelo menos 2 caracteres'),
  image: z.string().url('URL inválida').or(z.string().min(0)).optional(),
});

type HotelInfoFormData = z.infer<typeof hotelInfoSchema>;

const CATEGORY_OPTIONS = [
  { id: 'hotel', label: 'Hotel', icon: '🏨' },
  { id: 'pensao', label: 'Pensão', icon: '🏠' },
  { id: 'luxury', label: 'Luxo', icon: '⭐' },
  { id: 'resort', label: 'Resort', icon: '🌴' },
  { id: 'inn', label: 'Pousada', icon: '🛖' },
  { id: 'budget', label: 'Econômico', icon: '💰' },
  { id: 'boutique', label: 'Boutique', icon: '🛍️' },
  { id: 'business', label: 'Negócios', icon: '💼' },
];

const SERVICE_NAME_OPTIONS = [
  'Wi-Fi', 'Estacionamento', 'Piscina', 'Academia', 'Restaurante',
  'Bar', 'Spa', 'Ar Condicionado', 'TV a Cabo', 'Frigobar',
  'Serviço de Quarto', 'Recepção 24h', 'Lavanderia', 'Business Center',
  'Sala de Reunião', 'Transfer', 'Café da Manhã', 'Almoço', 'Jantar',
  'Massagem', 'Passeio',
];

const SERVICE_ICONS: Record<string, React.ElementType> = {
  'Wi-Fi': Wifi,
  'Estacionamento': Car,
  'Piscina': Waves,
  'Academia': Dumbbell,
  'Restaurante': UtensilsCrossed,
  'Bar': Wine,
  'Spa': Sparkles,
  'Ar Condicionado': Wind,
  'TV a Cabo': Tv,
  'Frigobar': Refrigerator,
  'Serviço de Quarto': Bell,
  'Recepção 24h': Clock,
  'Lavanderia': Shirt,
  'Business Center': Briefcase,
  'Sala de Reunião': Users,
  'Transfer': Car,
  'Café da Manhã': UtensilsCrossed,
  'Almoço': UtensilsCrossed,
  'Jantar': UtensilsCrossed,
  'Massagem': Sparkles,
  'Passeio': Package,
  'Eventos': Star,
  'Ginásio': Dumbbell,
  'Quadra': Package,
  'Sauna': Sparkles,
  'Biblioteca': Receipt,
  'Concierge': Bell,
  'Loja': ShoppingBag,
};

const SERVICE_ICON_OPTIONS = [
  { name: 'wifi', icon: Wifi },
  { name: 'car', icon: Car },
  { name: 'waves', icon: Waves },
  { name: 'dumbbell', icon: Dumbbell },
  { name: 'utensils', icon: UtensilsCrossed },
  { name: 'wine', icon: Wine },
  { name: 'sparkles', icon: Sparkles },
  { name: 'wind', icon: Wind },
  { name: 'tv', icon: Tv },
  { name: 'fridge', icon: Refrigerator },
  { name: 'bell', icon: Bell },
  { name: 'clock', icon: Clock },
  { name: 'shirt', icon: Shirt },
  { name: 'briefcase', icon: Briefcase },
  { name: 'users', icon: Users },
  { name: 'star', icon: Star },
  { name: 'package', icon: Package },
  { name: 'bed', icon: BedDouble },
  { name: 'tag', icon: Tag },
  { name: 'receipt', icon: Receipt },
];

function getServiceIcon(service: ProductService): React.ElementType {
  if (service.icon) {
    const iconName = service.icon.toLowerCase().replace(/\s+/g, '-');
    const found = SERVICE_ICON_OPTIONS.find(
      (opt) => opt.name === iconName || opt.name === service.icon
    );
    if (found) return found.icon;
  }
  return SERVICE_ICONS[service.name] || Package;
}

interface HotelModalProps {
  hotel?: Hotel;
  open: boolean;
  onClose: () => void;
  onSave: (data: any) => Promise<void>;
  loading?: boolean;
}

interface OfferFormData {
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

const amenityOptions = [
  'Wi-Fi', 'Estacionamento', 'Piscina', 'Academia', 'Restaurante',
  'Bar', 'Spa', 'Ar Condicionado', 'TV a Cabo', 'Frigobar',
  'Serviço de Quarto', 'Recepção 24h', 'Lavanderia', 'Business Center',
];

const TABS = [
  { id: 'info', label: 'Informações', icon: '📝' },
  { id: 'services', label: 'Produtos e Serviços', icon: '✨' },
  { id: 'photos', label: 'Fotos', icon: '📸' },
  { id: 'offers', label: 'Promoções e Ofertas', icon: '🏷️' },
  { id: 'rooms', label: 'Quartos', icon: '🛏️' },
];

export function HotelModal({ hotel, open, onClose, onSave, loading }: HotelModalProps) {
  console.log('HotelModal render:', { 
    hotel: hotel ? { id: hotel.id, name: hotel.name } : null, 
    open, 
    hasOnClose: !!onClose,
    loading 
  });
  const [activeTab, setActiveTab] = useState('info');
  const [categories, setCategories] = useState<string[]>([]);
  const [thumbnailIndex, setThumbnailIndex] = useState(0);
  const [newServiceName, setNewServiceName] = useState('');
  const [newServiceImageUrl, setNewServiceImageUrl] = useState('');
  const [offers, setOffers] = useState<Offer[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [newImage, setNewImage] = useState('');
  const [hasChanges, setHasChanges] = useState(false);
  const [showConfirmClose, setShowConfirmClose] = useState(false);
  const initialSnapshot = useRef<{
    name: string; description: string; location: string;
    categories: string[];
    offers: Offer[]; images: string[]; thumbnailIndex: number;
  } | null>(null);
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [editingOffer, setEditingOffer] = useState<Offer | null>(null);

  // Rooms state
  const [showRoomModal, setShowRoomModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<Room | undefined>();

  const { data: rooms, isLoading: roomsLoading } = useRooms(hotel?.id || 0);
  const createRoom = useCreateRoom(hotel?.id || 0);
  const updateRoom = useUpdateRoom(hotel?.id || 0);
  const deleteRoom = useDeleteRoom(hotel?.id || 0);

  const { data: productServices = [], isLoading: servicesLoading } = useProductServices(hotel?.id || 0);
  const createProductService = useCreateProductService(hotel?.id || 0);
  const deleteProductService = useDeleteProductService(hotel?.id || 0);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isValid },
  } = useForm<HotelInfoFormData>({
    resolver: zodResolver(hotelInfoSchema),
    mode: 'onChange',
    defaultValues: {
      name: '',
      description: '',
      location: '',
      image: '',
    },
  });

  // Track form changes - compare against initial snapshot, not hotel prop
  const watchedValues = watch(['name', 'description', 'location']);

  useEffect(() => {
    if (!initialSnapshot.current) return;
    const [name, description, location] = watchedValues || ['', '', ''];
    const snap = initialSnapshot.current;
    const hasChangesNow = 
      name !== snap.name ||
      (description || '') !== (snap.description || '') ||
      location !== snap.location ||
      JSON.stringify(categories) !== JSON.stringify(snap.categories) ||
      JSON.stringify(offers) !== JSON.stringify(snap.offers) ||
      JSON.stringify(images) !== JSON.stringify(snap.images) ||
      thumbnailIndex !== snap.thumbnailIndex;
    setHasChanges(hasChangesNow);
  }, [watchedValues, categories, offers, images, thumbnailIndex]);

  // Reset form when hotel changes
  useEffect(() => {
    if (hotel) {
      const allImages = hotel.images || (hotel.image ? [hotel.image] : []);
      initialSnapshot.current = {
        name: hotel.name,
        description: hotel.description || '',
        location: hotel.location,
        categories: hotel.categories || [hotel.category].filter(Boolean) as string[],
        offers: hotel.offers || [],
        images: allImages,
        thumbnailIndex: 0,
      };
      setCategories(initialSnapshot.current.categories);
      setOffers(initialSnapshot.current.offers);
      setImages(initialSnapshot.current.images);
      setThumbnailIndex(0);
      setHasChanges(false);
      reset({
        name: hotel.name,
        description: hotel.description || '',
        location: hotel.location,
      });
    } else {
      initialSnapshot.current = null;
      setCategories([]);
      setOffers([]);
      setImages([]);
      setThumbnailIndex(0);
      setHasChanges(false);
      reset({
        name: '',
        description: '',
        location: '',
      });
    }
  }, [hotel, reset]);

  // Handle modal close with unsaved changes
  const handleClose = () => {
    if (hasChanges) {
      setShowConfirmClose(true);
    } else {
      onClose();
    }
  };

  const confirmClose = () => {
    setShowConfirmClose(false);
    setHasChanges(false);
    onClose();
  };

  const handleSaveAndExit = async () => {
    await handleSubmit(onSubmit)();
    setShowConfirmClose(false);
    onClose();
  };

  const handleAddRoom = () => {
    setSelectedRoom(undefined);
    setShowRoomModal(true);
  };

  const handleEditRoom = (room: Room) => {
    setSelectedRoom(room);
    setShowRoomModal(true);
  };

  const handleDeleteRoom = async (room: Room) => {
    if (confirm(`Tem certeza que deseja remover o quarto "${room.type}"?`)) {
      await deleteRoom.mutateAsync(room.id);
    }
  };

  const handleSaveRoom = async (data: any) => {
    if (selectedRoom) {
      await updateRoom.mutateAsync({ roomId: selectedRoom.id, data });
    } else {
      await createRoom.mutateAsync(data);
    }
    setShowRoomModal(false);
    setSelectedRoom(undefined);
  };

  const onSubmit = async (data: HotelInfoFormData) => {
    const thumbnail = images[thumbnailIndex] || images[0] || '';
    const orderedImages = [
      thumbnail,
      ...images.filter((_, i) => i !== thumbnailIndex),
    ];
    await onSave({
      ...data,
      categories,
      image: thumbnail,
      images: orderedImages,
      offers,
    });
    setHasChanges(false);
  };

  const handleAddImage = () => {
    if (newImage && !images.includes(newImage)) {
      setImages([...images, newImage]);
      setNewImage('');
      setHasChanges(true);
    }
  };

  const handleRemoveImage = (image: string) => {
    const idx = images.indexOf(image);
    if (idx === -1) return;
    const updated = images.filter((i) => i !== image);
    setImages(updated);
    if (thumbnailIndex >= updated.length) {
      setThumbnailIndex(Math.max(0, updated.length - 1));
    } else if (idx < thumbnailIndex) {
      setThumbnailIndex(thumbnailIndex - 1);
    } else if (idx === thumbnailIndex && thumbnailIndex > 0) {
      setThumbnailIndex(0);
    }
    setHasChanges(true);
  };

  // Calculate progress
  const currentTabIndex = TABS.findIndex(t => t.id === activeTab);
  const progress = ((currentTabIndex + 1) / TABS.length) * 100;

  // Check tab validation
  const isTabValid = (tabId: string) => {
    if (tabId === 'info') {
      return isValid;
    }
    return true; // Other tabs don't have required fields
  };

  const tabsWithValidation = TABS.map(tab => ({
    ...tab,
    isValid: isTabValid(tab.id),
  }));

  return (
    <>
      <Dialog open={open} onOpenChange={(isOpen) => {
    console.log('Dialog onOpenChange:', isOpen);
    if (!isOpen) handleClose();
  }}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {hotel ? 'Editar Hotel' : 'Novo Hotel'}
              {loading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
            </DialogTitle>
            <DialogDescription>
              {hotel
                ? 'Gerencie todas as informações do hotel'
                : 'Preencha as informações para criar um novo hotel'}
            </DialogDescription>
          </DialogHeader>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            {/* Stepper Progress */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{activeTab === 'info' ? 'Preencha as informações' : `Etapa ${currentTabIndex + 1} de ${TABS.length}`}</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <TabsList className="grid w-full grid-cols-5 mt-4">
                {tabsWithValidation.map((tab) => (
                  <TabsTrigger 
                    key={tab.id} 
                    value={tab.id}
                    className={cn(
                      "gap-1 text-xs",
                      !tab.isValid && activeTab !== tab.id && "text-orange-500"
                    )}
                  >
                    {tab.isValid ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <AlertCircle className="h-3 w-3" />
                    )}
                    <span className="hidden sm:inline">{tab.label}</span>
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>
            <TabsContent value="info" className="space-y-4">
              <form id="hotel-form" onSubmit={handleSubmit(onSubmit)}>
                <div className="grid gap-4 py-4">
                  {/* Rating Display - Calculated from Reviews */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                        <span className="text-2xl font-bold text-blue-900">
                          {hotel?.averageRating?.toFixed(1) || hotel?.rating?.toFixed(1) || '0.0'}
                        </span>
                        <span className="text-sm text-blue-600">/ 5.0</span>
                      </div>
                      <div className="text-sm text-blue-700">
                        Baseado em {hotel?.reviews || 0} avaliações de clientes
                      </div>
                    </div>
                    <p className="text-xs text-blue-600 mt-2">
                      A classificação é calculada automaticamente a partir das avaliações dos clientes
                    </p>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="name">Nome do Hotel *</Label>
                    <div className="relative">
                      <Input 
                        id="name" 
                        {...register('name')} 
                        disabled={loading}
                        className={cn(
                          errors.name && 'border-red-500 focus:border-red-500'
                        )}
                      />
                      {errors.name && (
                        <AlertCircle className="absolute right-3 top-3 h-4 w-4 text-red-500" />
                      )}
                    </div>
                    {errors.name && (
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {errors.name.message}
                      </p>
                    )}
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="description">Descrição *</Label>
                    <div className="relative">
                      <textarea
                        id="description"
                        className={cn(
                          "flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
                          errors.description && 'border-red-500 focus:border-red-500'
                        )}
                        {...register('description')}
                        disabled={loading}
                      />
                      {errors.description && (
                        <AlertCircle className="absolute right-3 top-3 h-4 w-4 text-red-500" />
                      )}
                    </div>
                    {errors.description && (
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {errors.description.message}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      Mínimo 10 caracteres
                    </p>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="location">Localização *</Label>
                    <div className="relative">
                      <Input 
                        id="location" 
                        {...register('location')} 
                        disabled={loading}
                        className={cn(
                          errors.location && 'border-red-500 focus:border-red-500'
                        )}
                      />
                      {errors.location && (
                        <AlertCircle className="absolute right-3 top-3 h-4 w-4 text-red-500" />
                      )}
                    </div>
                    {errors.location && (
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        {errors.location.message}
                      </p>
                    )}
                  </div>

                  {/* Categories - Multiple Selection */}
                  <div className="grid gap-2">
                    <Label>Categorias do Hotel</Label>
                    <div className="flex flex-wrap gap-2">
                      {CATEGORY_OPTIONS.map((cat) => {
                        const isSelected = categories.includes(cat.id);
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => {
                              if (isSelected) {
                                setCategories(categories.filter(c => c !== cat.id));
                              } else {
                                setCategories([...categories, cat.id]);
                              }
                              setHasChanges(true);
                            }}
                            className={cn(
                              "flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-all",
                              isSelected 
                                ? "bg-primary text-primary-foreground border-primary" 
                                : "bg-background border-input hover:border-primary/50"
                            )}
                          >
                            <span>{cat.icon}</span>
                            <span>{cat.label}</span>
                          </button>
                        );
                      })}
                    </div>
                    {categories.length === 0 && (
                      <p className="text-xs text-muted-foreground">
                        Selecione pelo menos uma categoria
                      </p>
                    )}
                  </div>


                </div>
              </form>
            </TabsContent>

            <TabsContent value="services" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Produtos e Serviços do Hotel</CardTitle>
                  <p className="text-sm text-muted-foreground font-normal">
                    Adicione produtos e serviços com ícones para a experiência dos hóspedes
                  </p>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Add New Service Form */}
                  <div className="border rounded-lg p-4 space-y-3">
                    <h4 className="font-medium text-sm">Adicionar Novo Produto/Serviço</h4>
                    <div className="flex gap-3">
                      <Input
                        placeholder="Nome do serviço (ex: Wi-Fi Premium)"
                        value={newServiceName}
                        onChange={(e) => setNewServiceName(e.target.value)}
                        className="flex-1"
                      />
                      <Button
                        type="button"
                        onClick={async () => {
                          if (newServiceName.trim()) {
                            try {
                              await createProductService.mutateAsync({
                                name: newServiceName.trim(),
                                imageUrl: newServiceImageUrl.trim() || undefined,
                              });
                              setNewServiceName('');
                              setNewServiceImageUrl('');
                            } catch (err) {
                              console.error('Failed to create service:', err);
                            }
                          }
                        }}
                        disabled={!newServiceName.trim() || createProductService.isPending}
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Adicionar
                      </Button>
                    </div>
                    <div className="flex gap-3">
                      <Input
                        placeholder="URL da imagem (opcional)"
                        value={newServiceImageUrl}
                        onChange={(e) => setNewServiceImageUrl(e.target.value)}
                        className="flex-1"
                      />
                      {newServiceImageUrl && (
                        <div className="flex-shrink-0 h-10 w-10 rounded-lg overflow-hidden border">
                          <img
                            src={newServiceImageUrl}
                            alt="Preview"
                            className="h-full w-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://placehold.co/100?text=Erro';
                            }}
                          />
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Pode criar serviços personalizados ou selecionar dos disponíveis abaixo
                    </p>
                  </div>

                  {/* Quick Add Predefined Services */}
                  <div className="border rounded-lg p-4">
                    <h4 className="font-medium text-sm mb-3">Serviços Rápidos</h4>
                    <div className="flex flex-wrap gap-2">
                      {SERVICE_NAME_OPTIONS.filter(
                        (name) => !productServices.some(ps => ps.name === name)
                      ).map((serviceName) => {
                        const IconComponent = SERVICE_ICONS[serviceName] || Package;
                        return (
                          <button
                            key={serviceName}
                            type="button"
                            onClick={async () => {
                              try {
                                await createProductService.mutateAsync({
                                  name: serviceName,
                                });
                              } catch (err) {
                                console.error('Failed to create service:', err);
                              }
                            }}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-secondary text-secondary-foreground rounded-lg text-sm hover:bg-secondary/80 transition-colors"
                          >
                            <IconComponent className="h-4 w-4" />
                            <span>{serviceName}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Current Services List */}
                  <div className="border rounded-lg p-4">
                    <h4 className="font-medium text-sm mb-3">
                      Serviços Adicionados ({productServices.length})
                    </h4>
                    {servicesLoading ? (
                      <div className="flex items-center justify-center py-6">
                        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                      </div>
                    ) : productServices.length > 0 ? (
                      <div className="grid grid-cols-2 gap-3">
                        {productServices.map((service) => {
                          const IconComponent = getServiceIcon(service);
                          return (
                            <div
                              key={service.id}
                              className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg"
                            >
                              {service.imageUrl ? (
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg overflow-hidden border">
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
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                                  <IconComponent className="h-5 w-5 text-primary" />
                                </div>
                              )}
                              <span className="flex-1 font-medium text-sm">{service.name}</span>
                              <button
                                type="button"
                                onClick={async () => {
                                  try {
                                    await deleteProductService.mutateAsync(service.id);
                                  } catch (err) {
                                    console.error('Failed to delete service:', err);
                                  }
                                }}
                                className="text-red-500 hover:bg-red-50 rounded-full p-1"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-center py-6">
                        <Package className="mx-auto h-10 w-10 text-gray-400 mb-3" />
                        <p className="text-sm text-gray-500">
                          Nenhum serviço adicionado. Use as opções acima para adicionar.
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="photos" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Fotos do Hotel</CardTitle>
                  <p className="text-sm text-muted-foreground font-normal">
                    A primeira foto é a capa (thumbnail). Clique na estrela para mudar.
                  </p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-2">
                    <Input
                      value={newImage}
                      onChange={(e) => setNewImage(e.target.value)}
                      placeholder="Cole a URL da imagem..."
                      onKeyDown={(e) => e.key === 'Enter' && handleAddImage()}
                    />
                    <Button 
                      type="button" 
                      onClick={handleAddImage} 
                      size="icon"
                      disabled={!newImage}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>

                  {/* Image Previews */}
                  <div className="grid grid-cols-3 gap-4">
                    {images.map((image, index) => (
                      <div key={index} className="relative group">
                        <div className={cn(
                          "aspect-video rounded-lg overflow-hidden bg-gray-100",
                          index === thumbnailIndex && "ring-2 ring-amber-400"
                        )}>
                          <img
                            src={image}
                            alt={`Hotel ${index + 1}`}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://placehold.co/400x300?text=Imagem+inválida';
                            }}
                          />
                        </div>

                        {/* Thumbnail badge */}
                        {index === thumbnailIndex && (
                          <div className="absolute top-2 left-2 bg-amber-400 text-white text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                            <Star className="h-3 w-3 fill-white" />
                            Capa
                          </div>
                        )}

                        {/* Actions */}
                        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {index !== thumbnailIndex && (
                            <button
                              type="button"
                              onClick={() => {
                                setThumbnailIndex(index);
                                setHasChanges(true);
                              }}
                              className="bg-amber-500 text-white rounded-full p-1.5 hover:bg-amber-600"
                              title="Definir como capa"
                            >
                              <Star className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(image)}
                            className="bg-red-500 text-white rounded-full p-1.5 hover:bg-red-600"
                            title="Remover"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        {/* Reorder arrows */}
                        <div className="absolute bottom-2 left-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {index > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                const updated = [...images];
                                [updated[index - 1], updated[index]] = [updated[index], updated[index - 1]];
                                if (thumbnailIndex === index) setThumbnailIndex(index - 1);
                                else if (thumbnailIndex === index - 1) setThumbnailIndex(index);
                                setImages(updated);
                                setHasChanges(true);
                              }}
                              className="bg-black/50 text-white rounded-full p-1 hover:bg-black/70"
                            >
                              ←
                            </button>
                          )}
                          {index < images.length - 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                const updated = [...images];
                                [updated[index], updated[index + 1]] = [updated[index + 1], updated[index]];
                                if (thumbnailIndex === index) setThumbnailIndex(index + 1);
                                else if (thumbnailIndex === index + 1) setThumbnailIndex(index);
                                setImages(updated);
                                setHasChanges(true);
                              }}
                              className="bg-black/50 text-white rounded-full p-1 hover:bg-black/70"
                            >
                              →
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {images.length === 0 && (
                    <div className="text-center py-8">
                      <ImageIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                      <p className="text-sm text-gray-500">
                        Nenhuma foto adicionada. Cole URLs de imagens acima.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="offers" className="space-y-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-base">Pacotes e Ofertas</CardTitle>
                    <p className="text-sm text-muted-foreground font-normal mt-1">
                      Crie pacotes com produtos, serviços e quartos com desconto
                    </p>
                  </div>
                  <Button size="sm" onClick={() => {
                    setEditingOffer(null);
                    setShowOfferModal(true);
                  }}>
                    <Plus className="h-4 w-4 mr-2" />
                    Novo Pacote
                  </Button>
                </CardHeader>
                <CardContent>
                  {offers && offers.length > 0 ? (
                    <div className="space-y-4">
                      {offers.map((offer) => (
                        <div
                          key={offer.id}
                          className="border rounded-lg p-4 hover:bg-muted/50 transition-colors"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <h4 className="font-medium">{offer.title}</h4>
                                {offer.isActive && (
                                  <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full">
                                    Ativo
                                  </span>
                                )}
                              </div>
                              {offer.description && (
                                <p className="text-sm text-muted-foreground mt-1">
                                  {offer.description}
                                </p>
                              )}
                              <div className="flex items-center gap-3 mt-3">
                                <div className="flex items-center gap-1">
                                  <span className="text-lg font-bold text-muted-foreground line-through">
                                    {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(offer.originalPrice)}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <span className="text-lg font-bold text-primary">
                                    {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(offer.finalPrice)}
                                  </span>
                                </div>
                                <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full font-medium">
                                  -{offer.discountPercent}%
                                </span>
                              </div>
                              {offer.services && offer.services.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-3">
                                  {offer.services.map((service, idx) => (
                                    <span
                                      key={idx}
                                      className="px-2 py-0.5 bg-secondary text-secondary-foreground text-xs rounded"
                                    >
                                      {typeof service === 'string' ? service : service.name}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  setEditingOffer(offer);
                                  setShowOfferModal(true);
                                }}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  setOffers(offers.filter(o => o.id !== offer.id));
                                  setHasChanges(true);
                                }}
                              >
                                <Trash2 className="h-4 w-4 text-red-500" />
                              </Button>
                            </div>
                          </div>
                          <div className="text-xs text-muted-foreground mt-2">
                            Válido: {new Date(offer.startDate).toLocaleDateString('pt-AO')} - {new Date(offer.endDate).toLocaleDateString('pt-AO')}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <TagIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                      <p className="text-sm text-gray-500">
                        Nenhum pacote ou oferta criado. Clique em &quot;Novo Pacote&quot; para começar.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Offer Modal */}
              <OfferModal
                offer={editingOffer}
                open={showOfferModal}
                onClose={() => {
                  setShowOfferModal(false);
                  setEditingOffer(null);
                }}
                onSave={async (data) => {
                  const originalPrice = data.originalPrice;
                  const discountAmount = originalPrice * (data.discountPercent / 100);
                  const finalPrice = originalPrice - discountAmount;
                  
                  const offerData: Offer = {
                    id: editingOffer?.id || Date.now(),
                    title: data.title,
                    description: data.description,
                    originalPrice: data.originalPrice,
                    discountValue: discountAmount,
                    discountType: 'PERCENTAGE',
                    discountPercent: data.discountPercent,
                    finalPrice: finalPrice,
                    startDate: data.startDate,
                    endDate: data.endDate,
                    isActive: true,
                    services: data.services.map(name => ({ name, price: 0 })),
                  };
                  
                  if (editingOffer) {
                    setOffers(offers.map(o => o.id === editingOffer.id ? offerData : o));
                  } else {
                    setOffers([...offers, offerData]);
                  }
                  setShowOfferModal(false);
                  setEditingOffer(null);
                  setHasChanges(true);
                }}
                loading={false}
                rooms={rooms}
                services={productServices}
              />
            </TabsContent>

            <TabsContent value="rooms" className="space-y-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-base">Quartos do Hotel</CardTitle>
                  <Button size="sm" onClick={handleAddRoom}>
                    <Plus className="h-4 w-4 mr-2" />
                    Adicionar Quarto
                  </Button>
                </CardHeader>
                <CardContent>
                  {roomsLoading ? (
                    <div className="py-8 text-center">
                      <div className="h-8 w-8 mx-auto border-4 border-primary border-t-transparent rounded-full animate-spin" />
                      <p className="mt-2 text-sm text-gray-500">Carregando...</p>
                    </div>
                  ) : rooms && rooms.length > 0 ? (
                    <div className="space-y-3">
                      {rooms.map((room) => (
                        <div
                          key={room.id}
                          className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                        >
                          <div className="flex items-center gap-4">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                              <DoorOpen className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">{room.type}</p>
                              <p className="text-sm text-gray-500">
                                {room.capacity} hóspedes • {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(room.price)}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEditRoom(room)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteRoom(room)}
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-8 text-center">
                      <DoorOpen className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                      <p className="text-sm text-gray-500">Nenhum quarto cadastrado.</p>
                      <Button className="mt-4" onClick={handleAddRoom}>
                        <Plus className="h-4 w-4 mr-2" />
                        Adicionar Primeiro Quarto
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              <RoomModal
                room={selectedRoom}
                open={showRoomModal}
                onClose={() => {
                  setShowRoomModal(false);
                  setSelectedRoom(undefined);
                }}
                onSave={handleSaveRoom}
                loading={createRoom.isPending || updateRoom.isPending}
              />
            </TabsContent>
          </Tabs>

          <DialogFooter>
            <Button variant="outline" onClick={handleClose} disabled={loading}>
              Cancelar
            </Button>
            <Button
              form="hotel-form"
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
                  {hotel ? 'Atualizar' : 'Criar Hotel'}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmClose} onOpenChange={setShowConfirmClose}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-orange-600">
              <AlertTriangle className="h-5 w-5" />
              Alterações não salvas
            </DialogTitle>
            <DialogDescription>
              Você tem alterações que ainda não foram salvas. O que deseja fazer?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={handleSaveAndExit} disabled={loading} className="w-full sm:flex-1">
              Salvar e Sair
            </Button>
            <Button variant="destructive" onClick={confirmClose} disabled={loading} className="w-full sm:flex-1">
              Descartar Alterações
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

// Offer Modal Component
function OfferModal({ offer, open, onClose, onSave, loading, rooms = [], services = [] }: OfferModalProps) {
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
          <DialogTitle>{offer ? 'Editar Pacote' : 'Novo Pacote'}</DialogTitle>
          <DialogDescription>
            Crie um pacote com produtos, serviços e quartos com desconto especial
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Title */}
          <div className="grid gap-2">
            <Label htmlFor="offer-title">Nome do Pacote *</Label>
            <Input
              id="offer-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Pacote Lua de Mel Premium"
            />
          </div>

          {/* Description */}
          <div className="grid gap-2">
            <Label htmlFor="offer-description">Descrição</Label>
            <textarea
              id="offer-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              placeholder="Descreva o que está incluído no pacote..."
            />
          </div>

          {/* Price Settings */}
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="offer-original-price">Preço Original (AOA) *</Label>
              <Input
                id="offer-original-price"
                type="number"
                value={originalPrice}
                onChange={(e) => setOriginalPrice(Number(e.target.value))}
                placeholder="0"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="offer-discount">Desconto (%)</Label>
              <Input
                id="offer-discount"
                type="number"
                min="0"
                max="100"
                value={discountPercent}
                onChange={(e) => setDiscountPercent(Number(e.target.value))}
                placeholder="0"
              />
            </div>
          </div>

          {/* Final Price Preview */}
          {originalPrice > 0 && discountPercent > 0 && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-green-700">Preço Final:</span>
                <span className="text-xl font-bold text-green-800">
                  {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(calculatedFinalPrice)}
                </span>
              </div>
              <div className="text-xs text-green-600 mt-1">
                Economia de {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(originalPrice * (discountPercent / 100))}
              </div>
            </div>
          )}

          {/* Date Range */}
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="offer-start">Data de Início</Label>
              <Input
                id="offer-start"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="offer-end">Data de Término</Label>
              <Input
                id="offer-end"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>

          {/* Services Selection */}
          {services.length > 0 && (
            <div className="grid gap-3">
              <Label>Serviços Incluídos ({selectedServices.length} selecionados)</Label>
              <SearchInput
                value={serviceSearch}
                onChange={setServiceSearch}
                placeholder="Buscar serviços..."
              />
              <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                {services
                  .filter((s) =>
                    s.name.toLowerCase().includes(serviceSearch.toLowerCase())
                  )
                  .map((service) => {
                    const IconComponent = getServiceIcon(service);
                    const isSelected = selectedServices.includes(service.name);
                    return (
                      <div
                        key={service.id}
                        className={cn(
                          "flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all",
                          isSelected
                            ? "border-primary bg-primary/5"
                            : "hover:border-primary/50"
                        )}
                        onClick={() => toggleService(service.name)}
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
                        <span className="flex-1 font-medium text-sm">{service.name}</span>
                        <div className={cn(
                          "flex h-5 w-5 items-center justify-center rounded border-2 flex-shrink-0",
                          isSelected ? "bg-primary border-primary" : "border-muted-foreground"
                        )}>
                          {isSelected && (
                            <CheckCircle2 className="h-3 w-3 text-primary-foreground" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                {serviceSearch && services.filter((s) =>
                  s.name.toLowerCase().includes(serviceSearch.toLowerCase())
                ).length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Nenhum serviço encontrado para &quot;{serviceSearch}&quot;
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Rooms Selection */}
          {rooms.length > 0 && (
            <div className="grid gap-2">
              <Label>Quartos Incluídos</Label>
              <div className="space-y-2 max-h-[150px] overflow-y-auto">
                {rooms.map((room) => (
                  <div
                    key={room.id}
                    className={cn(
                      "flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all",
                      selectedRoomIds.includes(room.id)
                        ? "border-primary bg-primary/5"
                        : "hover:border-primary/50"
                    )}
                    onClick={() => toggleRoom(room.id)}
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "flex h-5 w-5 items-center justify-center rounded border-2",
                        selectedRoomIds.includes(room.id)
                          ? "bg-primary border-primary"
                          : "border-muted-foreground"
                      )}>
                        {selectedRoomIds.includes(room.id) && (
                          <CheckCircle2 className="h-3 w-3 text-primary-foreground" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{room.type}</p>
                        <p className="text-xs text-muted-foreground">
                          {room.capacity} hóspedes
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-medium">
                      {new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(room.price)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={loading || !title || originalPrice <= 0}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Salvando...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                {offer ? 'Atualizar' : 'Criar Pacote'}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}