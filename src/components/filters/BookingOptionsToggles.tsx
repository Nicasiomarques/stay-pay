/**
 * BookingOptionsToggles Component
 * Essential booking filters like free cancellation, breakfast included
 * Based on Booking.com and Airbnb trends (2024-2025)
 */

import React from 'react';
import { View, Text, Pressable, Switch } from 'react-native';
import {
  CalendarX,
  Coffee,
  Zap,
} from 'lucide-react-native';
import { haptics } from '@/utils/haptics';

interface BookingOptionsTogglesProps {
  freeCancellation: boolean;
  breakfastIncluded: boolean;
  instantBooking: boolean;
  onToggle: (key: 'freeCancellation' | 'breakfastIncluded' | 'instantBooking') => void;
}

const TOGGLE_OPTIONS = [
  {
    key: 'freeCancellation' as const,
    label: 'Cancelamento Grátis',
    description: 'Cancele sem custos',
    Icon: CalendarX,
    color: '#10B981',
  },
  {
    key: 'breakfastIncluded' as const,
    label: 'Café da Manhã Incluído',
    description: 'Pequeno-almoço incluído',
    Icon: Coffee,
    color: '#F59E0B',
  },
  {
    key: 'instantBooking' as const,
    label: 'Reserva Instantânea',
    description: 'Confirmação imediata',
    Icon: Zap,
    color: '#8B5CF6',
  },
];

export function BookingOptionsToggles({
  freeCancellation,
  breakfastIncluded,
  instantBooking,
  onToggle,
}: BookingOptionsTogglesProps) {
  const values = {
    freeCancellation,
    breakfastIncluded,
    instantBooking,
  };

  return (
    <View className="py-2">
      <Text className="text-base font-semibold text-gray-900 mb-4">
        Opções de Reserva
      </Text>
      <View className="gap-3">
        {TOGGLE_OPTIONS.map((option) => {
          const isActive = values[option.key];
          const Icon = option.Icon;

          return (
            <Pressable
              key={option.key}
              className={`flex-row items-center justify-between p-4 rounded-xl border-2 ${
                isActive
                  ? 'bg-primary/[0.08] border-primary'
                  : 'bg-gray-50 border-gray-200'
              }`}
              onPress={() => {
                haptics.light();
                onToggle(option.key);
              }}
            >
              <View className="flex-row items-center flex-1">
                <View
                  className="w-10 h-10 rounded-full items-center justify-center mr-3"
                  style={{ backgroundColor: `${option.color}20` }}
                >
                  <Icon size={20} color={option.color} strokeWidth={2} />
                </View>
                <View className="flex-1">
                  <Text
                    className={`text-[15px] font-semibold ${
                      isActive ? 'text-primary' : 'text-gray-900'
                    }`}
                  >
                    {option.label}
                  </Text>
                  <Text className="text-xs text-gray-500 mt-0.5">
                    {option.description}
                  </Text>
                </View>
              </View>
              <Switch
                value={isActive}
                onValueChange={() => {
                  haptics.light();
                  onToggle(option.key);
                }}
                trackColor={{ false: '#D4D4D4', true: '#0E64D2' }}
                thumbColor="#FFFFFF"
              />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
