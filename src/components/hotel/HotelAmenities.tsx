/**
 * HotelAmenities
 * Real amenities returned by the API (amenity names such as "wifi", "pool").
 * Unknown names are shown with a generic icon and their raw name.
 */

import { View, Text } from 'react-native';
import {
  Wifi,
  Waves,
  Car,
  Coffee,
  Dumbbell,
  Sparkles,
  UtensilsCrossed,
  Wine,
  Snowflake,
  Tv,
  ShieldCheck,
  Shirt,
  Check,
  type LucideIcon,
} from 'lucide-react-native';

const AMENITIES: Record<string, { label: string; icon: LucideIcon }> = {
  wifi: { label: 'Wi-Fi gratuito', icon: Wifi },
  pool: { label: 'Piscina', icon: Waves },
  parking: { label: 'Estacionamento', icon: Car },
  breakfast: { label: 'Pequeno-almoço', icon: Coffee },
  gym: { label: 'Ginásio', icon: Dumbbell },
  spa: { label: 'Spa', icon: Sparkles },
  restaurant: { label: 'Restaurante', icon: UtensilsCrossed },
  bar: { label: 'Bar', icon: Wine },
  ac: { label: 'Ar condicionado', icon: Snowflake },
  tv: { label: 'TV', icon: Tv },
  safe: { label: 'Cofre', icon: ShieldCheck },
  laundry: { label: 'Lavandaria', icon: Shirt },
};

export function HotelAmenities({ amenities }: { amenities: string[] }) {
  if (!amenities.length) return null;

  return (
    <View className="mb-6">
      <Text className="text-lg font-semibold text-gray-900 mb-4" accessibilityRole="header">
        Comodidades
      </Text>
      <View className="flex-row flex-wrap gap-3">
        {amenities.map((name) => {
          const amenity = AMENITIES[name] ?? { label: name, icon: Check };
          const Icon = amenity.icon;
          return (
            <View key={name} className="flex-row items-center gap-2 bg-gray-100 px-4 py-3 rounded-xl">
              <Icon size={20} color="#525252" strokeWidth={1.5} />
              <Text className="text-sm text-gray-600 font-medium">{amenity.label}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}
