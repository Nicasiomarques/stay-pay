/**
 * PensaoFilters Component
 * Specific filters for Pensões (hourly stay establishments)
 * Based on local Angolan market and international hourly hotel apps
 * (Dayuse, BYHOURS, etc.)
 */

import React, { useState } from 'react';
import { View, Text, Pressable, Switch, ScrollView } from 'react-native';
import {
  Clock,
  Lock,
  DoorClosed,
  Smartphone,
  Car,
  UserX,
  VolumeX,
  Bath,
  FlipHorizontal,
  Tv,
  Wind,
  Wine,
  Lightbulb,
  Speaker,
  Heart,
  Crown,
  Sparkles,
  Home,
  Zap,
  Moon,
  Sun,
  Check,
  ChevronDown,
  ChevronUp,
} from 'lucide-react-native';
import {
  HOURLY_DURATION_OPTIONS,
  PRIVACY_OPTIONS,
  PENSAO_AMENITIES,
  ROOM_THEME_OPTIONS,
  AVAILABILITY_OPTIONS,
} from '@/config/constants/filters';
import { haptics } from '@/utils/haptics';

export interface PensaoFilterState {
  duration: number | null;
  privacyOptions: string[];
  amenities: string[];
  roomTheme: string | null;
  availability: string | null;
}

interface PensaoFiltersProps {
  filters: PensaoFilterState;
  onUpdateFilter: <K extends keyof PensaoFilterState>(
    key: K,
    value: PensaoFilterState[K]
  ) => void;
}

const getPrivacyIcon = (iconName: string, isSelected: boolean) => {
  const color = isSelected ? '#0E64D2' : '#737373';
  const size = 20;
  const strokeWidth = 2;

  switch (iconName) {
    case 'door-closed':
      return <DoorClosed size={size} color={color} strokeWidth={strokeWidth} />;
    case 'smartphone':
      return <Smartphone size={size} color={color} strokeWidth={strokeWidth} />;
    case 'car':
      return <Car size={size} color={color} strokeWidth={strokeWidth} />;
    case 'user-x':
      return <UserX size={size} color={color} strokeWidth={strokeWidth} />;
    case 'volume-x':
      return <VolumeX size={size} color={color} strokeWidth={strokeWidth} />;
    default:
      return <Lock size={size} color={color} strokeWidth={strokeWidth} />;
  }
};

const getAmenityIcon = (iconName: string, isSelected: boolean) => {
  const color = isSelected ? '#FFFFFF' : '#737373';
  const size = 18;
  const strokeWidth = 2;

  switch (iconName) {
    case 'bath':
      return <Bath size={size} color={color} strokeWidth={strokeWidth} />;
    case 'flip-horizontal':
      return <FlipHorizontal size={size} color={color} strokeWidth={strokeWidth} />;
    case 'tv':
      return <Tv size={size} color={color} strokeWidth={strokeWidth} />;
    case 'wind':
      return <Wind size={size} color={color} strokeWidth={strokeWidth} />;
    case 'wine':
      return <Wine size={size} color={color} strokeWidth={strokeWidth} />;
    case 'lightbulb':
      return <Lightbulb size={size} color={color} strokeWidth={strokeWidth} />;
    case 'speaker':
      return <Speaker size={size} color={color} strokeWidth={strokeWidth} />;
    default:
      return <Sparkles size={size} color={color} strokeWidth={strokeWidth} />;
  }
};

const getThemeIcon = (iconName: string, color: string) => {
  const size = 20;
  const strokeWidth = 2;

  switch (iconName) {
    case 'heart':
      return <Heart size={size} color={color} strokeWidth={strokeWidth} />;
    case 'crown':
      return <Crown size={size} color={color} strokeWidth={strokeWidth} />;
    case 'sparkles':
      return <Sparkles size={size} color={color} strokeWidth={strokeWidth} />;
    case 'home':
      return <Home size={size} color={color} strokeWidth={strokeWidth} />;
    case 'zap':
      return <Zap size={size} color={color} strokeWidth={strokeWidth} />;
    default:
      return <Sparkles size={size} color={color} strokeWidth={strokeWidth} />;
  }
};

const getAvailabilityIcon = (iconName: string, isSelected: boolean) => {
  const color = isSelected ? '#8B5CF6' : '#737373';
  const size = 18;
  const strokeWidth = 2;

  switch (iconName) {
    case 'clock':
      return <Clock size={size} color={color} strokeWidth={strokeWidth} />;
    case 'moon':
      return <Moon size={size} color={color} strokeWidth={strokeWidth} />;
    case 'sun':
      return <Sun size={size} color={color} strokeWidth={strokeWidth} />;
    case 'zap':
      return <Zap size={size} color={color} strokeWidth={strokeWidth} />;
    default:
      return <Clock size={size} color={color} strokeWidth={strokeWidth} />;
  }
};

// Duration Selector Component
function DurationSelector({
  selected,
  onSelect,
}: {
  selected: number | null;
  onSelect: (value: number | null) => void;
}) {
  return (
    <View className="mb-6">
      <View className="flex-row items-center gap-2.5 mb-4">
        <View className="w-8 h-8 rounded-full bg-purple-100 items-center justify-center">
          <Clock size={16} color="#8B5CF6" strokeWidth={2} />
        </View>
        <View>
          <Text className="text-base font-semibold text-gray-900">
            Duração da Estadia
          </Text>
          <Text className="text-xs text-gray-500">Escolha o período desejado</Text>
        </View>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 10 }}
      >
        {HOURLY_DURATION_OPTIONS.map((option) => {
          const isSelected = selected === option.value;
          return (
            <Pressable
              key={option.value}
              className={`px-5 py-3.5 rounded-xl border-2 min-w-[90px] items-center ${
                isSelected
                  ? 'bg-purple-100 border-purple-500'
                  : 'bg-gray-50 border-gray-200'
              }`}
              onPress={() => {
                haptics.light();
                onSelect(isSelected ? null : option.value);
              }}
            >
              <Text
                className={`text-lg font-bold ${
                  isSelected ? 'text-purple-600' : 'text-gray-700'
                }`}
              >
                {option.value}h
              </Text>
              <Text
                className={`text-xs mt-0.5 ${
                  isSelected ? 'text-purple-500' : 'text-gray-500'
                }`}
              >
                {option.label.replace(/\d+ Horas?/, '').trim() || 'Horas'}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

// Privacy Options Component
function PrivacyOptionsSelector({
  selected,
  onToggle,
}: {
  selected: string[];
  onToggle: (id: string) => void;
}) {
  return (
    <View className="mb-6">
      <View className="flex-row items-center gap-2.5 mb-4">
        <View className="w-8 h-8 rounded-full bg-blue-100 items-center justify-center">
          <Lock size={16} color="#3B82F6" strokeWidth={2} />
        </View>
        <View className="flex-1">
          <Text className="text-base font-semibold text-gray-900">
            Privacidade e Discrição
          </Text>
          <Text className="text-xs text-gray-500">
            Opções para maior conforto e anonimato
          </Text>
        </View>
        {selected.length > 0 && (
          <View className="min-w-[24px] h-6 rounded-full bg-blue-100 items-center justify-center px-2">
            <Text className="text-xs font-bold text-blue-600">{selected.length}</Text>
          </View>
        )}
      </View>
      <View className="gap-2">
        {PRIVACY_OPTIONS.map((option) => {
          const isSelected = selected.includes(option.id);
          return (
            <Pressable
              key={option.id}
              className={`flex-row items-center p-3.5 rounded-xl border-2 ${
                isSelected
                  ? 'bg-blue-50 border-blue-400'
                  : 'bg-gray-50 border-gray-200'
              }`}
              onPress={() => {
                haptics.light();
                onToggle(option.id);
              }}
            >
              <View
                className={`w-10 h-10 rounded-full mr-3 items-center justify-center ${
                  isSelected ? 'bg-blue-100' : 'bg-gray-200'
                }`}
              >
                {getPrivacyIcon(option.icon, isSelected)}
              </View>
              <View className="flex-1">
                <Text
                  className={`text-sm font-semibold ${
                    isSelected ? 'text-blue-700' : 'text-gray-900'
                  }`}
                >
                  {option.label}
                </Text>
                <Text className="text-xs text-gray-500">{option.description}</Text>
              </View>
              <View
                className={`w-6 h-6 rounded-md border-2 items-center justify-center ${
                  isSelected
                    ? 'bg-blue-500 border-blue-500'
                    : 'bg-white border-gray-300'
                }`}
              >
                {isSelected && <Check size={14} color="#FFFFFF" strokeWidth={3} />}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// Room Theme Selector Component
function RoomThemeSelector({
  selected,
  onSelect,
}: {
  selected: string | null;
  onSelect: (id: string | null) => void;
}) {
  return (
    <View className="mb-6">
      <Text className="text-base font-semibold text-gray-900 mb-1">
        Ambiente do Quarto
      </Text>
      <Text className="text-xs text-gray-500 mb-4">
        Escolha o estilo que combina com você
      </Text>
      <View className="flex-row flex-wrap gap-2">
        {ROOM_THEME_OPTIONS.map((option) => {
          const isSelected = selected === option.id;
          return (
            <Pressable
              key={option.id}
              className={`flex-row items-center px-4 py-3 rounded-xl border-2 ${
                isSelected ? 'border-2' : 'bg-gray-50 border-gray-200'
              }`}
              style={
                isSelected
                  ? {
                      backgroundColor: `${option.color}15`,
                      borderColor: option.color,
                    }
                  : undefined
              }
              onPress={() => {
                haptics.light();
                onSelect(isSelected ? null : option.id);
              }}
            >
              <View
                className="w-8 h-8 rounded-full mr-2 items-center justify-center"
                style={{ backgroundColor: `${option.color}20` }}
              >
                {getThemeIcon(option.icon, option.color)}
              </View>
              <Text
                className="text-sm font-medium"
                style={{ color: isSelected ? option.color : '#374151' }}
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

// Amenities Grid Component
function AmenitiesGrid({
  selected,
  onToggle,
}: {
  selected: string[];
  onToggle: (id: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const displayAmenities = expanded ? PENSAO_AMENITIES : PENSAO_AMENITIES.slice(0, 6);

  return (
    <View className="mb-6">
      <View className="flex-row items-center justify-between mb-4">
        <View>
          <Text className="text-base font-semibold text-gray-900">
            Comodidades do Quarto
          </Text>
          <Text className="text-xs text-gray-500">
            Amenidades disponíveis
          </Text>
        </View>
        {selected.length > 0 && (
          <View className="min-w-[24px] h-6 rounded-full bg-primary/20 items-center justify-center px-2">
            <Text className="text-xs font-bold text-primary">{selected.length}</Text>
          </View>
        )}
      </View>
      <View className="flex-row flex-wrap gap-2">
        {displayAmenities.map((amenity) => {
          const isSelected = selected.includes(amenity.id);
          return (
            <Pressable
              key={amenity.id}
              className={`flex-row items-center px-3 py-2.5 rounded-xl border ${
                isSelected
                  ? 'bg-primary border-primary'
                  : 'bg-gray-50 border-gray-200'
              }`}
              onPress={() => {
                haptics.light();
                onToggle(amenity.id);
              }}
            >
              <View
                className={`w-7 h-7 rounded-full mr-2 items-center justify-center ${
                  isSelected ? 'bg-white/20' : 'bg-gray-200'
                }`}
              >
                {getAmenityIcon(amenity.icon, isSelected)}
              </View>
              <Text
                className={`text-sm font-medium ${
                  isSelected ? 'text-white' : 'text-gray-700'
                }`}
              >
                {amenity.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {PENSAO_AMENITIES.length > 6 && (
        <Pressable
          className="flex-row items-center justify-center py-3 mt-2"
          onPress={() => {
            haptics.light();
            setExpanded(!expanded);
          }}
        >
          <Text className="text-sm font-medium text-primary mr-1">
            {expanded ? 'Ver menos' : `Ver mais ${PENSAO_AMENITIES.length - 6} opções`}
          </Text>
          {expanded ? (
            <ChevronUp size={16} color="#0E64D2" strokeWidth={2} />
          ) : (
            <ChevronDown size={16} color="#0E64D2" strokeWidth={2} />
          )}
        </Pressable>
      )}
    </View>
  );
}

// Availability Selector Component
function AvailabilitySelector({
  selected,
  onSelect,
}: {
  selected: string | null;
  onSelect: (id: string | null) => void;
}) {
  return (
    <View className="mb-6">
      <Text className="text-base font-semibold text-gray-900 mb-1">
        Disponibilidade
      </Text>
      <Text className="text-xs text-gray-500 mb-4">
        Horário de funcionamento
      </Text>
      <View className="flex-row flex-wrap gap-2">
        {AVAILABILITY_OPTIONS.map((option) => {
          const isSelected = selected === option.id;
          return (
            <Pressable
              key={option.id}
              className={`flex-row items-center px-4 py-3 rounded-xl border-2 ${
                isSelected
                  ? 'bg-purple-50 border-purple-400'
                  : 'bg-gray-50 border-gray-200'
              }`}
              onPress={() => {
                haptics.light();
                onSelect(isSelected ? null : option.id);
              }}
            >
              <View
                className={`w-8 h-8 rounded-full mr-2 items-center justify-center ${
                  isSelected ? 'bg-purple-100' : 'bg-gray-200'
                }`}
              >
                {getAvailabilityIcon(option.icon, isSelected)}
              </View>
              <Text
                className={`text-sm font-medium ${
                  isSelected ? 'text-purple-700' : 'text-gray-700'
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

// Main Component
export function PensaoFilters({ filters, onUpdateFilter }: PensaoFiltersProps) {
  const toggleArrayItem = <K extends keyof PensaoFilterState>(
    key: K,
    itemId: string
  ) => {
    const currentArray = filters[key] as string[];
    const newArray = currentArray.includes(itemId)
      ? currentArray.filter((id) => id !== itemId)
      : [...currentArray, itemId];
    onUpdateFilter(key, newArray as PensaoFilterState[K]);
  };

  return (
    <View className="py-2">
      {/* Header */}
      <View className="flex-row items-center gap-3 mb-6 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl border border-purple-100">
        <View className="w-12 h-12 rounded-full bg-purple-100 items-center justify-center">
          <Lock size={24} color="#8B5CF6" strokeWidth={2} />
        </View>
        <View className="flex-1">
          <Text className="text-lg font-bold text-gray-900">Filtros de Pensão</Text>
          <Text className="text-sm text-gray-500">
            Estadia por hora com total privacidade
          </Text>
        </View>
      </View>

      {/* Duration */}
      <DurationSelector
        selected={filters.duration}
        onSelect={(value) => onUpdateFilter('duration', value)}
      />

      {/* Privacy Options */}
      <PrivacyOptionsSelector
        selected={filters.privacyOptions}
        onToggle={(id) => toggleArrayItem('privacyOptions', id)}
      />

      {/* Room Theme */}
      <RoomThemeSelector
        selected={filters.roomTheme}
        onSelect={(id) => onUpdateFilter('roomTheme', id)}
      />

      {/* Amenities */}
      <AmenitiesGrid
        selected={filters.amenities}
        onToggle={(id) => toggleArrayItem('amenities', id)}
      />

      {/* Availability */}
      <AvailabilitySelector
        selected={filters.availability}
        onSelect={(id) => onUpdateFilter('availability', id)}
      />
    </View>
  );
}

export const DEFAULT_PENSAO_FILTERS: PensaoFilterState = {
  duration: null,
  privacyOptions: [],
  amenities: [],
  roomTheme: null,
  availability: null,
};
