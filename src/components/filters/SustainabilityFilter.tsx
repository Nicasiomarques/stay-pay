/**
 * SustainabilityFilter Component
 * Eco-friendly and sustainability filter
 * Important trend: 76% of travelers prefer eco-conscious hotels
 */

import React from 'react';
import { View, Text, Pressable, Switch } from 'react-native';
import {
  Leaf,
  Sun,
  Droplets,
  Recycle,
  MapPin,
  BadgeCheck,
  Check,
} from 'lucide-react-native';
import { SUSTAINABILITY_OPTIONS } from '@/config/constants/filters';
import { haptics } from '@/utils/haptics';

interface SustainabilityFilterProps {
  enabled: boolean;
  selectedOptions: string[];
  onToggleEnabled: () => void;
  onToggleOption: (optionId: string) => void;
}

const getIcon = (iconName: string, isSelected: boolean) => {
  const color = isSelected ? '#059669' : '#737373';
  const size = 18;
  const strokeWidth = 2;

  switch (iconName) {
    case 'badge-check':
      return <BadgeCheck size={size} color={color} strokeWidth={strokeWidth} />;
    case 'sun':
      return <Sun size={size} color={color} strokeWidth={strokeWidth} />;
    case 'droplets':
      return <Droplets size={size} color={color} strokeWidth={strokeWidth} />;
    case 'recycle':
      return <Recycle size={size} color={color} strokeWidth={strokeWidth} />;
    case 'map-pin':
      return <MapPin size={size} color={color} strokeWidth={strokeWidth} />;
    case 'leaf':
      return <Leaf size={size} color={color} strokeWidth={strokeWidth} />;
    default:
      return <Leaf size={size} color={color} strokeWidth={strokeWidth} />;
  }
};

export function SustainabilityFilter({
  enabled,
  selectedOptions,
  onToggleEnabled,
  onToggleOption,
}: SustainabilityFilterProps) {
  return (
    <View className="py-2">
      <Pressable
        className={`flex-row items-center justify-between p-4 rounded-xl border-2 ${
          enabled
            ? 'bg-emerald-50 border-emerald-400'
            : 'bg-gray-50 border-gray-200'
        }`}
        onPress={() => {
          haptics.light();
          onToggleEnabled();
        }}
      >
        <View className="flex-row items-center flex-1">
          <View
            className={`w-10 h-10 rounded-full items-center justify-center mr-3 ${
              enabled ? 'bg-emerald-100' : 'bg-gray-200'
            }`}
          >
            <Leaf size={20} color={enabled ? '#059669' : '#737373'} strokeWidth={2} />
          </View>
          <View className="flex-1">
            <Text
              className={`text-[15px] font-semibold ${
                enabled ? 'text-emerald-700' : 'text-gray-900'
              }`}
            >
              Hospedagem Sustentável
            </Text>
            <Text className="text-xs text-gray-500 mt-0.5">
              Hotéis com práticas eco-friendly
            </Text>
          </View>
        </View>
        <Switch
          value={enabled}
          onValueChange={() => {
            haptics.light();
            onToggleEnabled();
          }}
          trackColor={{ false: '#D4D4D4', true: '#059669' }}
          thumbColor="#FFFFFF"
        />
      </Pressable>

      {enabled && (
        <View className="mt-3 pl-2 gap-2">
          <Text className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
            Certificações e práticas
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {SUSTAINABILITY_OPTIONS.map((option) => {
              const isSelected = selectedOptions.includes(option.id);

              return (
                <Pressable
                  key={option.id}
                  className={`flex-row items-center px-3 py-2.5 rounded-xl border ${
                    isSelected
                      ? 'bg-emerald-50 border-emerald-300'
                      : 'bg-white border-gray-200'
                  }`}
                  onPress={() => {
                    haptics.light();
                    onToggleOption(option.id);
                  }}
                >
                  <View
                    className={`w-7 h-7 rounded-full mr-2 items-center justify-center ${
                      isSelected ? 'bg-emerald-100' : 'bg-gray-100'
                    }`}
                  >
                    {getIcon(option.icon, isSelected)}
                  </View>
                  <Text
                    className={`text-sm font-medium ${
                      isSelected ? 'text-emerald-700' : 'text-gray-700'
                    }`}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}
    </View>
  );
}
