/**
 * AccessibilityFilter Component
 * Accessibility options filter
 * Important trend: 68% of travelers want advanced accessibility filters
 * Market projected at $135B by 2032
 */

import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import {
  Accessibility,
  ArrowUpDown,
  GripHorizontal,
  ParkingSquare,
  DoorOpen,
  Eye,
  Ear,
  ChevronDown,
  ChevronUp,
  Check,
} from 'lucide-react-native';
import { ACCESSIBILITY_OPTIONS } from '@/config/constants/filters';
import { haptics } from '@/utils/haptics';

interface AccessibilityFilterProps {
  selected: string[];
  onToggle: (optionId: string) => void;
}

const getIcon = (iconName: string, isSelected: boolean) => {
  const color = isSelected ? '#0E64D2' : '#737373';
  const size = 18;
  const strokeWidth = 2;

  switch (iconName) {
    case 'accessibility':
      return <Accessibility size={size} color={color} strokeWidth={strokeWidth} />;
    case 'arrow-up-down':
      return <ArrowUpDown size={size} color={color} strokeWidth={strokeWidth} />;
    case 'grip-horizontal':
      return <GripHorizontal size={size} color={color} strokeWidth={strokeWidth} />;
    case 'square-parking':
      return <ParkingSquare size={size} color={color} strokeWidth={strokeWidth} />;
    case 'door-open':
      return <DoorOpen size={size} color={color} strokeWidth={strokeWidth} />;
    case 'eye':
      return <Eye size={size} color={color} strokeWidth={strokeWidth} />;
    case 'ear':
      return <Ear size={size} color={color} strokeWidth={strokeWidth} />;
    default:
      return <Accessibility size={size} color={color} strokeWidth={strokeWidth} />;
  }
};

export function AccessibilityFilter({ selected, onToggle }: AccessibilityFilterProps) {
  const [expanded, setExpanded] = useState(false);
  const displayOptions = expanded ? ACCESSIBILITY_OPTIONS : ACCESSIBILITY_OPTIONS.slice(0, 4);
  const hasMore = ACCESSIBILITY_OPTIONS.length > 4;
  const selectedCount = selected.length;

  return (
    <View className="py-2">
      <View className="flex-row items-center justify-between mb-4">
        <View className="flex-row items-center gap-2.5">
          <View className="w-8 h-8 rounded-full bg-blue-100 items-center justify-center">
            <Accessibility size={16} color="#3B82F6" strokeWidth={2} />
          </View>
          <View>
            <Text className="text-base font-semibold text-gray-900">
              Acessibilidade
            </Text>
            <Text className="text-xs text-gray-500">
              Recursos para mobilidade reduzida
            </Text>
          </View>
        </View>
        {selectedCount > 0 && (
          <View className="min-w-[24px] h-6 rounded-full bg-primary/20 items-center justify-center px-2">
            <Text className="text-xs font-bold text-primary">{selectedCount}</Text>
          </View>
        )}
      </View>
      <View className="gap-2">
        {displayOptions.map((option) => {
          const isSelected = selected.includes(option.id);

          return (
            <Pressable
              key={option.id}
              className={`flex-row items-center p-3.5 rounded-xl border-2 ${
                isSelected
                  ? 'bg-primary/[0.08] border-primary'
                  : 'bg-gray-50 border-gray-200'
              }`}
              onPress={() => {
                haptics.light();
                onToggle(option.id);
              }}
            >
              <View
                className={`w-9 h-9 rounded-lg mr-3 items-center justify-center ${
                  isSelected ? 'bg-primary/20' : 'bg-gray-200'
                }`}
              >
                {getIcon(option.icon, isSelected)}
              </View>
              <Text
                className={`flex-1 text-sm font-medium ${
                  isSelected ? 'text-primary' : 'text-gray-700'
                }`}
              >
                {option.label}
              </Text>
              <View
                className={`w-6 h-6 rounded-md border-2 items-center justify-center ${
                  isSelected
                    ? 'bg-primary border-primary'
                    : 'bg-white border-gray-300'
                }`}
              >
                {isSelected && <Check size={14} color="#FFFFFF" strokeWidth={3} />}
              </View>
            </Pressable>
          );
        })}
      </View>
      {hasMore && (
        <Pressable
          className="flex-row items-center justify-center py-3 mt-2"
          onPress={() => {
            haptics.light();
            setExpanded(!expanded);
          }}
        >
          <Text className="text-sm font-medium text-primary mr-1">
            {expanded ? 'Ver menos' : `Ver mais ${ACCESSIBILITY_OPTIONS.length - 4} opções`}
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
