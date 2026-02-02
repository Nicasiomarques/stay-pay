/**
 * WorkFriendlyFilter Component
 * Work-friendly amenities filter for remote workers
 * Post-pandemic trend: remote work + leisure travel (workation)
 */

import React from 'react';
import { View, Text, Pressable, Switch } from 'react-native';
import {
  Laptop,
  Wifi,
  VolumeX,
  Briefcase,
  Users,
  Check,
} from 'lucide-react-native';
import { WORK_FRIENDLY_AMENITIES } from '@/config/constants/filters';
import { haptics } from '@/utils/haptics';

interface WorkFriendlyFilterProps {
  enabled: boolean;
  selectedAmenities: string[];
  onToggleEnabled: () => void;
  onToggleAmenity: (amenityId: string) => void;
}

const getIcon = (iconName: string, isSelected: boolean) => {
  const color = isSelected ? '#0E64D2' : '#737373';
  const size = 18;
  const strokeWidth = 2;

  switch (iconName) {
    case 'wifi':
      return <Wifi size={size} color={color} strokeWidth={strokeWidth} />;
    case 'laptop':
      return <Laptop size={size} color={color} strokeWidth={strokeWidth} />;
    case 'volume-x':
      return <VolumeX size={size} color={color} strokeWidth={strokeWidth} />;
    case 'briefcase':
      return <Briefcase size={size} color={color} strokeWidth={strokeWidth} />;
    case 'users':
      return <Users size={size} color={color} strokeWidth={strokeWidth} />;
    default:
      return <Laptop size={size} color={color} strokeWidth={strokeWidth} />;
  }
};

export function WorkFriendlyFilter({
  enabled,
  selectedAmenities,
  onToggleEnabled,
  onToggleAmenity,
}: WorkFriendlyFilterProps) {
  return (
    <View className="py-2">
      <Pressable
        className={`flex-row items-center justify-between p-4 rounded-xl border-2 ${
          enabled
            ? 'bg-violet-50 border-violet-400'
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
              enabled ? 'bg-violet-100' : 'bg-gray-200'
            }`}
          >
            <Laptop size={20} color={enabled ? '#8B5CF6' : '#737373'} strokeWidth={2} />
          </View>
          <View className="flex-1">
            <Text
              className={`text-[15px] font-semibold ${
                enabled ? 'text-violet-700' : 'text-gray-900'
              }`}
            >
              Ideal para Trabalho Remoto
            </Text>
            <Text className="text-xs text-gray-500 mt-0.5">
              WiFi rápido, mesa de trabalho e ambiente tranquilo
            </Text>
          </View>
        </View>
        <Switch
          value={enabled}
          onValueChange={() => {
            haptics.light();
            onToggleEnabled();
          }}
          trackColor={{ false: '#D4D4D4', true: '#8B5CF6' }}
          thumbColor="#FFFFFF"
        />
      </Pressable>

      {enabled && (
        <View className="mt-3 pl-2 gap-2">
          <Text className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
            Comodidades específicas
          </Text>
          {WORK_FRIENDLY_AMENITIES.map((amenity) => {
            const isSelected = selectedAmenities.includes(amenity.id);

            return (
              <Pressable
                key={amenity.id}
                className={`flex-row items-center p-3 rounded-xl border ${
                  isSelected
                    ? 'bg-violet-50 border-violet-300'
                    : 'bg-white border-gray-200'
                }`}
                onPress={() => {
                  haptics.light();
                  onToggleAmenity(amenity.id);
                }}
              >
                <View
                  className={`w-8 h-8 rounded-lg mr-3 items-center justify-center ${
                    isSelected ? 'bg-violet-100' : 'bg-gray-100'
                  }`}
                >
                  {getIcon(amenity.icon, isSelected)}
                </View>
                <Text
                  className={`flex-1 text-sm font-medium ${
                    isSelected ? 'text-violet-700' : 'text-gray-700'
                  }`}
                >
                  {amenity.label}
                </Text>
                <View
                  className={`w-5 h-5 rounded border-2 items-center justify-center ${
                    isSelected
                      ? 'bg-violet-500 border-violet-500'
                      : 'bg-white border-gray-300'
                  }`}
                >
                  {isSelected && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
                </View>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}
