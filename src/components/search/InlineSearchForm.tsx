/**
 * InlineSearchForm
 * Desktop/tablet search: destination field (with suggestions) + "Pesquisar" button.
 * Enter or the button submits the typed text; picking a suggestion submits it directly.
 */

import { useState } from 'react';
import { View } from 'react-native';
import { LocationAutocomplete } from './LocationAutocomplete';
import { Button } from '@/components/ui/button';
import { RecentSearchesService } from '@/services/recentSearches';

interface InlineSearchFormProps {
  initialValue?: string;
  onSearch: (location: string) => void;
  placeholder?: string;
}

export function InlineSearchForm({ initialValue = '', onSearch, placeholder }: InlineSearchFormProps) {
  const [query, setQuery] = useState(initialValue);

  // Follow external changes (e.g. "Ver todos" cleared the location) — adjusted during render
  const [syncedInitial, setSyncedInitial] = useState(initialValue);
  if (initialValue !== syncedInitial) {
    setSyncedInitial(initialValue);
    setQuery(initialValue);
  }

  const submit = (value: string) => {
    const trimmed = value.trim();
    if (trimmed) void RecentSearchesService.add(trimmed);
    onSearch(trimmed);
  };

  return (
    <View className="flex-row items-start gap-3 z-10" accessibilityRole="search">
      <View className="flex-1 z-10">
        <LocationAutocomplete
          variant="inline"
          value={query}
          onChangeText={setQuery}
          onSelectLocation={submit}
          placeholder={placeholder ?? 'Cidade, bairro ou nome do alojamento'}
          autoFocus={false}
        />
      </View>
      <Button size="md" onPress={() => submit(query)} accessibilityLabel="Pesquisar">
        Pesquisar
      </Button>
    </View>
  );
}
