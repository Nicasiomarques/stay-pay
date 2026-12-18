import { z } from 'zod';
import {
  Wifi, Car, Waves, Dumbbell, UtensilsCrossed, Wine,
  Sparkles, Wind, Tv, Refrigerator, Bell, Clock,
  Shirt, Briefcase, Users, Tag, Package, Star, Receipt,
  ShoppingBag, BedDouble, Building2, Home, Palmtree, Tent,
  Wallet, Store, Heart, Crown, Camera, Gift, DoorOpen,
} from 'lucide-react';
import type { Offer, ProductService } from '@/types/api';

export const hotelInfoSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  description: z.string().min(10, 'Descrição deve ter pelo menos 10 caracteres'),
  location: z.string().min(2, 'Localização deve ter pelo menos 2 caracteres'),
  image: z.string().url('URL inválida').or(z.string().min(0)).optional(),
});

export type HotelInfoFormData = z.infer<typeof hotelInfoSchema>;

export const ROOM_TYPES = [
  { value: 'standard', label: 'Standard', icon: BedDouble, suggestedPrice: 15000 },
  { value: 'deluxe', label: 'Deluxe', icon: Sparkles, suggestedPrice: 25000 },
  { value: 'suite', label: 'Suite', icon: Star, suggestedPrice: 40000 },
  { value: 'presidential', label: 'Presidential', icon: Crown, suggestedPrice: 80000 },
  { value: 'family', label: 'Familiar', icon: Users, suggestedPrice: 30000 },
  { value: 'couple', label: 'Casal', icon: Heart, suggestedPrice: 20000 },
];

export const CATEGORY_OPTIONS = [
  { id: 'hotel', label: 'Hotel', icon: Building2 },
  { id: 'pensao', label: 'Pensão', icon: Home },
  { id: 'luxury', label: 'Luxo', icon: Star },
  { id: 'resort', label: 'Resort', icon: Palmtree },
  { id: 'inn', label: 'Pousada', icon: Tent },
  { id: 'budget', label: 'Econômico', icon: Wallet },
  { id: 'boutique', label: 'Boutique', icon: Store },
  { id: 'business', label: 'Negócios', icon: Briefcase },
];

export const SERVICE_NAME_OPTIONS = [
  'Wi-Fi', 'Estacionamento', 'Piscina', 'Academia', 'Restaurante',
  'Bar', 'Spa', 'Ar Condicionado', 'TV a Cabo', 'Frigobar',
  'Serviço de Quarto', 'Recepção 24h', 'Lavanderia', 'Business Center',
  'Sala de Reunião', 'Transfer', 'Café da Manhã', 'Almoço', 'Jantar',
  'Massagem', 'Passeio',
];

export const SERVICE_ICONS: Record<string, React.ElementType> = {
  'Wi-Fi': Wifi, 'Estacionamento': Car, 'Piscina': Waves,
  'Academia': Dumbbell, 'Restaurante': UtensilsCrossed, 'Bar': Wine,
  'Spa': Sparkles, 'Ar Condicionado': Wind, 'TV a Cabo': Tv,
  'Frigobar': Refrigerator, 'Serviço de Quarto': Bell, 'Recepção 24h': Clock,
  'Lavanderia': Shirt, 'Business Center': Briefcase, 'Sala de Reunião': Users,
  'Transfer': Car, 'Café da Manhã': UtensilsCrossed, 'Almoço': UtensilsCrossed,
  'Jantar': UtensilsCrossed, 'Massagem': Sparkles, 'Passeio': Package,
  'Eventos': Star, 'Ginásio': Dumbbell, 'Quadra': Package, 'Sauna': Sparkles,
  'Biblioteca': Receipt, 'Concierge': Bell, 'Loja': ShoppingBag,
};

export const SERVICE_ICON_OPTIONS = [
  { name: 'wifi', icon: Wifi }, { name: 'car', icon: Car },
  { name: 'waves', icon: Waves }, { name: 'dumbbell', icon: Dumbbell },
  { name: 'utensils', icon: UtensilsCrossed }, { name: 'wine', icon: Wine },
  { name: 'sparkles', icon: Sparkles }, { name: 'wind', icon: Wind },
  { name: 'tv', icon: Tv }, { name: 'fridge', icon: Refrigerator },
  { name: 'bell', icon: Bell }, { name: 'clock', icon: Clock },
  { name: 'shirt', icon: Shirt }, { name: 'briefcase', icon: Briefcase },
  { name: 'users', icon: Users }, { name: 'star', icon: Star },
  { name: 'package', icon: Package }, { name: 'bed', icon: BedDouble },
  { name: 'tag', icon: Tag }, { name: 'receipt', icon: Receipt },
];

export function getServiceIcon(service: ProductService): React.ElementType {
  if (service.icon) {
    const iconName = service.icon.toLowerCase().replace(/\s+/g, '-');
    const found = SERVICE_ICON_OPTIONS.find(
      (opt) => opt.name === iconName || opt.name === service.icon
    );
    if (found) return found.icon;
  }
  return SERVICE_ICONS[service.name] || Package;
}

export const TABS = [
  { id: 'info', label: 'Informações', icon: Building2 },
  { id: 'services', label: 'Serviços', icon: Sparkles },
  { id: 'photos', label: 'Fotos', icon: Camera },
  { id: 'offers', label: 'Ofertas', icon: Gift },
  { id: 'rooms', label: 'Quartos', icon: DoorOpen },
];
export type DiscountType = Offer['discountType'];

export const DISCOUNT_TYPES: { value: DiscountType; label: string }[] = [
  { value: 'PERCENTAGE', label: 'Percentagem' },
  { value: 'FIXED', label: 'Valor fixo' },
];

/** Amount taken off `price`: `value` is a % for PERCENTAGE offers and an AOA amount for FIXED ones. */
export function discountAmount(price: number, type: DiscountType, value: number): number {
  return type === 'FIXED' ? Math.min(value, price) : price * (value / 100);
}
