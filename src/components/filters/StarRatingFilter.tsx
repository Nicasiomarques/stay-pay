/**
 * StarRatingFilter Component
 * Hotel star classification filter (1-5 stars)
 * Different from user reviews - this is official hotel classification
 */

import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Star } from 'lucide-react-native';
import { STAR_RATING_OPTIONS } from '@/config/constants/filters';
import { haptics } from '@/utils/haptics';

interface StarRatingFilterProps {
  selected: number[];
  onToggle: (star: number) => void;
}

export function StarRatingFilter({ selected, onToggle }: StarRatingFilterProps) {
  return (
    <View className="py-2">
      <Text className="text-base font-semibold text-gray-900 mb-1">
        Classificação por Estrelas
      </Text>
      <Text className="text-xs text-gray-500 mb-4">
        Classificação oficial do hotel
      </Text>
      <View className="gap-2">
        {STAR_RATING_OPTIONS.map((option) => {
          const isSelected = selected.includes(option.value);

          return (
            <Pressable
              key={option.value}
              className={`flex-row items-center justify-between p-3.5 rounded-xl border-2 ${
                isSelected
                  ? 'bg-amber-50 border-amber-400'
                  : 'bg-gray-50 border-gray-200'
              }`}
              onPress={() => {
                haptics.light();
                onToggle(option.value);
              }}
            >
              <View className="flex-row items-center">
                <View className="flex-row mr-3">
                  {[...Array(option.value)].map((_, i) => (
                    <Star
                      key={i}
                      size={16}
                      color="#F59E0B"
                      fill="#F59E0B"
                      strokeWidth={0}
                    />
                  ))}
                  {[...Array(5 - option.value)].map((_, i) => (
                    <Star
                      key={i}
                      size={16}
                      color="#D4D4D4"
                      fill="#D4D4D4"
                      strokeWidth={0}
                    />
                  ))}
                </View>
                <Text
                  className={`text-sm font-medium ${
                    isSelected ? 'text-amber-700' : 'text-gray-600'
                  }`}
                >
                  {option.description}
                </Text>
              </View>
              <View
                className={`w-6 h-6 rounded-full border-2 items-center justify-center ${
                  isSelected
                    ? 'bg-amber-500 border-amber-500'
                    : 'bg-white border-gray-300'
                }`}
              >
                {isSelected && (
                  <View className="w-2.5 h-2.5 rounded-full bg-white" />
                )}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
