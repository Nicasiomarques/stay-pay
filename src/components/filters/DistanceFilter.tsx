/**
 * DistanceFilter Component
 * Filter by distance from city center
 * Essential filter used by Booking.com and Airbnb
 */

import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { MapPin, Navigation } from 'lucide-react-native';
import { DISTANCE_OPTIONS } from '@/config/constants/filters';
import { haptics } from '@/utils/haptics';

interface DistanceFilterProps {
  selected: number | undefined;
  onSelect: (distance: number | undefined) => void;
}

export function DistanceFilter({ selected, onSelect }: DistanceFilterProps) {
  return (
    <View className="py-2">
      <View className="flex-row items-center gap-2.5 mb-4">
        <View className="w-8 h-8 rounded-full bg-red-100 items-center justify-center">
          <MapPin size={16} color="#EF4444" strokeWidth={2} />
        </View>
        <Text className="text-base font-semibold text-gray-900">
          Distância do Centro
        </Text>
      </View>
      <View className="flex-row flex-wrap gap-2">
        {DISTANCE_OPTIONS.map((option) => {
          const isSelected = selected === option.value || (option.value === 0 && selected === undefined);

          return (
            <Pressable
              key={option.value}
              className={`px-4 py-3 rounded-xl border-2 ${
                isSelected
                  ? 'bg-red-50 border-red-400'
                  : 'bg-gray-50 border-gray-200'
              }`}
              onPress={() => {
                haptics.light();
                onSelect(option.value === 0 ? undefined : option.value);
              }}
            >
              <Text
                className={`text-sm font-medium ${
                  isSelected ? 'text-red-600' : 'text-gray-600'
                }`}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
