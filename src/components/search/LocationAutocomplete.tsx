/**
 * LocationAutocomplete Component
 * Search input with animated dropdown suggestions
 */

import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import type { TextInputInstance } from 'react-native';
import { Search, ArrowRight } from 'lucide-react-native';
import { colors } from '@theme';
import { useDebounce } from '@/hooks/useDebounce';
import { useLocationSuggestions } from '@/hooks/useLocationSuggestions';
import { LocationSuggestionItem } from './LocationSuggestionItem';
import { shadows } from '@/utils/shadows';

interface LocationAutocompleteProps {
  value: string;
  onChangeText: (text: string) => void;
  onSelectLocation: (location: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  /** Accessible name of the field */
  label?: string;
  /** 'modal' = full-screen search (default), 'inline' = compact field in a toolbar */
  variant?: 'modal' | 'inline';
}

export function LocationAutocomplete({
  value,
  onChangeText,
  onSelectLocation,
  placeholder = 'Para onde vai?',
  autoFocus = true,
  label = 'Destino ou nome do alojamento',
  variant = 'modal',
}: LocationAutocompleteProps) {
  const inputRef = useRef<TextInputInstance>(null);
  // The list opens only after the user types in the field and closes when focus leaves the
  // field and the list (a pre-filled query, e.g. on the results page, must not cover them).
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => setOpen(false), 150);
  };
  useEffect(() => cancelClose, []);

  const debouncedQuery = useDebounce(value, 300);
  const suggestions = useLocationSuggestions(debouncedQuery);

  const handleSelectLocation = (location: string) => {
    cancelClose();
    setOpen(false);
    onChangeText(location);
    onSelectLocation(location);
    inputRef.current?.blur();
  };

  const trimmed = value.trim();

  // Free-text search (the API matches city/area AND property name). Before, Enter did nothing
  // and, with no matching suggestion (e.g. hotels list not loaded yet on a slow connection,
  // or no hotels at all), the screen stayed blank with no way forward.
  const submitQuery = () => {
    if (trimmed.length > 0) handleSelectLocation(trimmed);
  };

  const showDropdown = open && trimmed.length >= 1;
  const hasExactSuggestion = suggestions.some((s) => s.name.toLowerCase() === trimmed.toLowerCase());

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="z-[1000]"
    >
      {/* Search Input */}
      <View
        className={`flex-row items-center rounded-xl px-4 border-[1.5px] border-gray-200 ${
          variant === 'inline' ? 'bg-white h-12' : 'bg-gray-50 py-3'
        }`}
      >
        <View className="mr-3">
          <Search size={20} color={colors.text.secondary} />
        </View>
        <TextInput
          ref={inputRef}
          className="flex-1 text-base text-gray-900 p-0"
          value={value}
          onChangeText={(text) => {
            setOpen(true);
            onChangeText(text);
          }}
          onFocus={cancelClose}
          onBlur={scheduleClose}
          onKeyPress={(e) => {
            if (e.nativeEvent.key === 'Escape') setOpen(false);
          }}
          placeholder={placeholder}
          placeholderTextColor={colors.text.secondary}
          autoFocus={autoFocus}
          autoCapitalize="words"
          autoCorrect={false}
          returnKeyType="search"
          enterKeyHint="search"
          onSubmitEditing={submitQuery}
          accessibilityLabel={label}
          accessibilityHint="Escreva e prima Enter para pesquisar"
        />
      </View>

      {/* Suggestions Dropdown: always offers the typed text as a search */}
      {showDropdown && (
        <View
          className={`absolute left-0 right-0 bg-white rounded-xl max-h-[350px] z-[1001] ${
            variant === 'inline' ? 'top-[52px]' : 'top-[60px]'
          }`}
          style={shadows.dropdown}
        >
          {!hasExactSuggestion && (
            <Pressable
              onPress={submitQuery}
              onFocus={cancelClose}
              onBlur={scheduleClose}
              className="flex-row items-center py-3.5 px-4 min-h-[56px] bg-white active:bg-gray-50 border-b border-gray-100"
              accessibilityRole="button"
              accessibilityLabel={`Pesquisar ${trimmed}`}
            >
              <View className="mr-3">
                <Search size={20} color={colors.primary} />
              </View>
              <Text className="flex-1 text-[15px] font-medium text-gray-900" numberOfLines={1}>
                Pesquisar “{trimmed}”
              </Text>
              <ArrowRight size={18} color={colors.text.secondary} />
            </Pressable>
          )}
          <FlatList
            data={suggestions}
            keyExtractor={(item) => item.name}
            renderItem={({ item }) => (
              <LocationSuggestionItem
                name={item.name}
                hotelCount={item.hotelCount}
                onPress={() => handleSelectLocation(item.name)}
                onFocus={cancelClose}
                onBlur={scheduleClose}
              />
            )}
            keyboardShouldPersistTaps="handled"
            className="flex-grow-0"
            contentContainerClassName="py-1"
          />
        </View>
      )}
    </KeyboardAvoidingView>
  );
}
