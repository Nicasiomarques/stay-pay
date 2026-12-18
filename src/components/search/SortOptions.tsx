/**
 * SortOptions
 * Result ordering, using the sort orders the hotels API supports (sortBy).
 */

import { View, Text, Pressable, ScrollView } from 'react-native';

export type SortKey = 'relevance' | 'price-asc' | 'price-desc' | 'rating';

export const SORT_OPTIONS: { id: SortKey; label: string }[] = [
  { id: 'relevance', label: 'Relevância' },
  { id: 'price-asc', label: 'Preço mais baixo' },
  { id: 'price-desc', label: 'Preço mais alto' },
  { id: 'rating', label: 'Melhor avaliação' },
];

interface SortOptionsProps {
  value: SortKey;
  onChange: (value: SortKey) => void;
}

export function SortOptions({ value, onChange }: SortOptionsProps) {
  return (
    <View className="flex-row items-center">
      <Text className="text-sm text-gray-600 mr-2" nativeID="sort-label">
        Ordenar:
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8 }}
        accessibilityRole="radiogroup"
        accessibilityLabel="Ordenar resultados"
      >
        {SORT_OPTIONS.map((option) => {
          const isActive = option.id === value;
          return (
            <Pressable
              key={option.id}
              onPress={() => onChange(option.id)}
              accessibilityRole="radio"
              accessibilityState={{ checked: isActive }}
              className={`px-3.5 min-h-[44px] justify-center rounded-full border ${
                isActive ? 'bg-gray-900 border-gray-900' : 'bg-white border-gray-300'
              }`}
            >
              <Text className={`text-sm font-medium ${isActive ? 'text-white' : 'text-gray-700'}`}>{option.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
