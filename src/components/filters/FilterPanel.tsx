/**
 * FilterPanel
 * The filter form shared by the mobile bottom sheet and the desktop sidebar.
 *
 * Only filters that useFilteredHotels really applies are offered. The previous sheet also
 * showed destination type, rooms/beds, free cancellation, breakfast, instant booking, stars,
 * distance and work amenities, none of which changed the results, plus a made-up price chart.
 */

import { View, Text, TextInput, Pressable, Switch } from 'react-native';
import { Star, Crown, Palmtree, Building2, PiggyBank, Sparkles } from 'lucide-react-native';
import { FilterState } from '@/types/filters';
import { AnimatedChip } from './AnimatedChip';
import { AnimatedCounterButton } from './AnimatedCounterButton';
import { PensaoFilters } from './PensaoFilters';
import { colors } from '@theme';

const PROPERTY_TYPES = [
  { id: 'luxury', label: 'Luxo', icon: Crown },
  { id: 'resort', label: 'Resort', icon: Palmtree },
  { id: 'business', label: 'Negócios', icon: Building2 },
  { id: 'budget', label: 'Económico', icon: PiggyBank },
  { id: 'boutique', label: 'Boutique', icon: Sparkles },
];

const RATING_OPTIONS = [
  { value: 0, label: 'Qualquer' },
  { value: 3, label: '3+' },
  { value: 4, label: '4+' },
  { value: 4.5, label: '4,5+' },
];

const MAX_GUESTS = 10;

interface FilterPanelProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="mb-7">
      <Text className="text-base font-semibold text-gray-900 mb-3" accessibilityRole="header">
        {title}
      </Text>
      {children}
    </View>
  );
}

function PriceField({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <View className="flex-1">
      <Text className="text-xs font-medium text-gray-600 mb-1.5">{label}</Text>
      <View className="flex-row items-center bg-white rounded-xl px-3 h-12 border border-gray-300">
        <TextInput
          className="flex-1 text-base font-semibold text-gray-900 p-0 min-w-0"
          value={String(value)}
          onChangeText={(text) => onChange(parseInt(text.replace(/\D/g, ''), 10) || 0)}
          keyboardType="number-pad"
          inputMode="numeric"
          accessibilityLabel={`Preço ${label.toLowerCase()} por noite, em milhares de kwanzas`}
        />
        <Text className="text-sm text-gray-600 ml-1">mil Kz</Text>
      </View>
    </View>
  );
}

export function FilterPanel({ filters, onChange }: FilterPanelProps) {
  const update = <K extends keyof FilterState>(key: K, value: FilterState[K]) =>
    onChange({ ...filters, [key]: value });
  const isPensao = filters.propertyTypes.includes('pensao');
  const guests = filters.guestCapacity ?? 0;

  if (isPensao) {
    return (
      <View>
        <RatingSection filters={filters} update={update} />
        <PensaoFilters
          filters={filters.pensaoFilters}
          onUpdateFilter={(key, value) => update('pensaoFilters', { ...filters.pensaoFilters, [key]: value })}
        />
      </View>
    );
  }

  return (
    <View>
      <Section title="Tipo de alojamento">
        <View className="flex-row flex-wrap gap-2">
          {PROPERTY_TYPES.map((type) => {
            const isActive = filters.propertyTypes.includes(type.id);
            return (
              <AnimatedChip
                key={type.id}
                label={type.label}
                icon={type.icon}
                isActive={isActive}
                onPress={() =>
                  update(
                    'propertyTypes',
                    isActive
                      ? filters.propertyTypes.filter((t) => t !== type.id)
                      : [...filters.propertyTypes, type.id]
                  )
                }
              />
            );
          })}
        </View>
      </Section>

      <Section title="Preço por noite">
        <View className="flex-row items-end gap-3">
          <PriceField
            label="Mínimo"
            value={filters.priceRange[0]}
            onChange={(v) => update('priceRange', [Math.min(v, filters.priceRange[1]), filters.priceRange[1]])}
          />
          <PriceField
            label="Máximo"
            value={filters.priceRange[1]}
            onChange={(v) => update('priceRange', [filters.priceRange[0], Math.max(v, filters.priceRange[0])])}
          />
        </View>
      </Section>

      <RatingSection filters={filters} update={update} />

      <Section title="Hóspedes">
        <View className="flex-row items-center justify-between">
          <Text className="text-sm text-gray-700 flex-1 mr-3">
            {guests === 0 ? 'Qualquer capacidade' : `Quartos para ${guests} ou mais`}
          </Text>
          <View className="flex-row items-center gap-3">
            <AnimatedCounterButton
              type="decrement"
              disabled={guests === 0}
              onPress={() => update('guestCapacity', guests <= 1 ? undefined : guests - 1)}
            />
            <Text
              className="text-lg font-semibold text-gray-900 min-w-[24px] text-center"
              accessibilityLiveRegion="polite"
              accessibilityLabel={guests === 0 ? 'Qualquer número de hóspedes' : `${guests} hóspedes`}
            >
              {guests === 0 ? '–' : guests}
            </Text>
            <AnimatedCounterButton
              type="increment"
              disabled={guests >= MAX_GUESTS}
              onPress={() => update('guestCapacity', Math.min(guests + 1, MAX_GUESTS))}
            />
          </View>
        </View>
      </Section>

      <Section title="Trabalho">
        <Pressable
          onPress={() => update('workFriendly', !filters.workFriendly)}
          className="flex-row items-center justify-between min-h-[44px]"
          accessibilityRole="switch"
          accessibilityState={{ checked: filters.workFriendly }}
          accessibilityLabel="Bom para trabalhar: Wi-Fi ou espaço de reuniões"
        >
          <Text className="text-sm text-gray-700 flex-1 mr-3">Wi-Fi ou espaço de reuniões</Text>
          <Switch
            value={filters.workFriendly}
            onValueChange={(v) => update('workFriendly', v)}
            trackColor={{ true: colors.primary, false: colors.gray300 }}
            accessibilityElementsHidden
            importantForAccessibility="no"
          />
        </Pressable>
      </Section>
    </View>
  );
}

function RatingSection({
  filters,
  update,
}: {
  filters: FilterState;
  update: <K extends keyof FilterState>(key: K, value: FilterState[K]) => void;
}) {
  return (
    <Section title="Avaliação mínima">
      <View className="flex-row flex-wrap gap-2" accessibilityRole="radiogroup">
        {RATING_OPTIONS.map((option) => {
          const isActive = filters.minRating === option.value;
          return (
            <Pressable
              key={option.value}
              onPress={() => update('minRating', option.value)}
              className={`flex-row items-center gap-1 px-4 min-h-[44px] rounded-full border ${
                isActive ? 'bg-primary border-primary' : 'bg-gray-100 border-gray-200'
              }`}
              accessibilityRole="radio"
              accessibilityState={{ checked: isActive }}
              accessibilityLabel={option.value === 0 ? 'Qualquer avaliação' : `${option.label} estrelas`}
            >
              {option.value > 0 && (
                <Star size={14} color={isActive ? '#FFFFFF' : '#B45309'} fill={isActive ? '#FFFFFF' : '#F59E0B'} strokeWidth={0} />
              )}
              <Text className={`text-sm font-semibold ${isActive ? 'text-white' : 'text-gray-700'}`}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </Section>
  );
}
