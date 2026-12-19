/**
 * SearchModeToggle
 * Hotéis (por noite) / Por hora (pensões) switch, used on the home hero and the results page.
 */

import { View, Text, Pressable } from 'react-native';
import { Building2, Clock } from 'lucide-react-native';
import { haptics } from '@/utils/haptics';
import type { SearchMode } from '@/utils/filters';

interface SearchModeToggleProps {
  mode: SearchMode;
  onChange: (mode: SearchMode) => void;
  /** 'glass' sits on a photo (home hero); 'solid' on a white surface */
  variant?: 'glass' | 'solid';
}

const OPTIONS: { id: SearchMode; label: string; icon: typeof Building2; activeColor: string }[] = [
  { id: 'hotels', label: 'Hotéis', icon: Building2, activeColor: '#0E64D2' },
  // purple-700: 7:1 on white (purple-600 was used before at 5.7:1; both pass AA)
  { id: 'hourly', label: 'Por hora', icon: Clock, activeColor: '#7E22CE' },
];

export function SearchModeToggle({ mode, onChange, variant = 'solid' }: SearchModeToggleProps) {
  const isGlass = variant === 'glass';
  return (
    <View
      className={`flex-row p-1 rounded-full ${isGlass ? 'border border-white/30' : 'bg-gray-100'}`}
      style={isGlass ? { backgroundColor: 'rgba(255,255,255,0.18)' } : undefined}
      accessibilityRole="tablist"
      accessibilityLabel="Tipo de estadia"
    >
      {OPTIONS.map((option) => {
        const isActive = mode === option.id;
        const Icon = option.icon;
        const inactiveColor = isGlass ? '#FFFFFF' : '#404040';
        return (
          <Pressable
            key={option.id}
            onPress={() => {
              if (isActive) return;
              haptics.light();
              onChange(option.id);
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={option.id === 'hourly' ? 'Por hora (pensões)' : 'Hotéis, por noite'}
            className={`flex-1 flex-row items-center justify-center min-h-[44px] px-4 rounded-full ${
              isActive ? 'bg-white' : ''
            }`}
            style={isActive && !isGlass ? { shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 4, shadowOffset: { width: 0, height: 1 }, elevation: 1 } : undefined}
          >
            <Icon size={16} color={isActive ? option.activeColor : inactiveColor} strokeWidth={2} />
            <Text
              className="ml-2 text-sm font-semibold"
              style={{ color: isActive ? option.activeColor : inactiveColor }}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
