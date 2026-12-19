import { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { keepPreviousData } from '@tanstack/react-query';
import { ArrowLeft, SlidersHorizontal, Search } from 'lucide-react-native';

import { useHotels, useSearchHotels, useIsAuthenticated, useFavorites, useToggleFavorite } from '@/hooks/queries';
import { useBooking } from '@/contexts';
import { FilterBottomSheet } from '@/components/filters/FilterBottomSheet';
import { FilterPanel } from '@/components/filters/FilterPanel';
import { FilterState, DEFAULT_FILTERS } from '@/types/filters';
import { useFilteredHotels } from '@/hooks/useFilteredHotels';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useSlowLoading } from '@/hooks/useSlowLoading';
import { PageContainer } from '@/components/layout';
import {
  InlineSearchForm,
  SearchModal,
  SearchModeToggle,
  SearchResults,
  SortOptions,
  type SortKey,
} from '@/components/search';
import { countActiveFilters, filtersForMode, modeFromFilters, type SearchMode } from '@/utils/filters';
import { haptics } from '@/utils/haptics';

const SIDEBAR_WIDTH = 300;

export default function SearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ q?: string; tipo?: string }>();
  const { booking, setSearchLocation } = useBooking();
  const { isDesktop, isWide } = useBreakpoint();

  // URL (?q=) wins so a web refresh / shared link keeps the search; the context is the app flow
  const location = (params.q ?? booking.searchLocation ?? '').trim();
  const [filters, setFilters] = useState<FilterState>(() =>
    filtersForMode(DEFAULT_FILTERS, params.tipo === 'por-hora' ? 'hourly' : 'hotels')
  );
  const [sort, setSort] = useState<SortKey>('relevance');
  const [filterVisible, setFilterVisible] = useState(false);
  const [searchModalVisible, setSearchModalVisible] = useState(false);
  const mode = modeFromFilters(filters);

  const isUserAuthenticated = useIsAuthenticated();
  const { data: favorites } = useFavorites({ enabled: isUserAuthenticated === true });
  const toggleFavoriteMutation = useToggleFavorite();
  const favoriteHotelIds = useMemo(() => new Set((favorites ?? []).map((fav) => fav.hotelId)), [favorites]);

  // Server-side ordering (API sortBy) over up to 50 results; previous results stay visible
  // (dimmed) while a new order or search loads instead of the screen going blank.
  const apiParams = useMemo(() => ({ limit: 50, ...(sort !== 'relevance' ? { sortBy: sort } : {}) }), [sort]);
  const hasLocation = !!location;
  const searchQuery = useSearchHotels(location, apiParams, { placeholderData: keepPreviousData });
  const listQuery = useHotels(apiParams, { enabled: !hasLocation, placeholderData: keepPreviousData });
  const active = hasLocation ? searchQuery : listQuery;
  const allHotels = (hasLocation ? searchQuery.data : listQuery.data?.hotels) ?? [];
  const isSlow = useSlowLoading(active.isLoading);

  const filtered = useFilteredHotels(allHotels, filters);
  const hotels = mode === 'hotels' ? filtered.filter((h) => h.category !== 'pensao') : filtered;
  const otherModeCount =
    mode === 'hotels' ? allHotels.filter((h) => h.category === 'pensao').length : allHotels.filter((h) => h.category !== 'pensao').length;
  const activeFilterCount = countActiveFilters(filters);

  const runSearch = (q: string) => {
    haptics.medium();
    setSearchLocation(q);
    router.setParams({ q });
  };

  const changeMode = (next: SearchMode) => {
    setFilters((prev) => filtersForMode(prev, next));
    router.setParams({ tipo: next === 'hourly' ? 'por-hora' : 'hoteis' });
  };

  const clearFilters = () => setFilters(filtersForMode(DEFAULT_FILTERS, mode));

  const handleBack = () => {
    haptics.light();
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  };

  const empty = (() => {
    if (activeFilterCount > 0) {
      return {
        kind: 'filters' as const,
        title: 'Nenhum resultado com estes filtros',
        message: 'Experimente alargar o preço, baixar a avaliação mínima ou remover filtros.',
        primary: { label: 'Limpar filtros', onPress: clearFilters },
        secondary: hasLocation ? { label: 'Ver todos os alojamentos', onPress: () => runSearch('') } : undefined,
      };
    }
    const switchMode =
      otherModeCount > 0
        ? {
            label: mode === 'hotels' ? `Ver ${otherModeCount} com estadia por hora` : `Ver ${otherModeCount} hotéis`,
            onPress: () => changeMode(mode === 'hotels' ? 'hourly' : 'hotels'),
          }
        : undefined;
    if (hasLocation) {
      return {
        kind: 'search' as const,
        title: `Sem ${mode === 'hourly' ? 'pensões' : 'alojamentos'} para “${location}”`,
        message: 'Verifique a ortografia ou experimente outra cidade, bairro ou nome do alojamento.',
        primary: switchMode ?? { label: 'Ver todos os alojamentos', onPress: () => runSearch('') },
        secondary: isWide ? undefined : { label: 'Nova pesquisa', onPress: () => setSearchModalVisible(true) },
      };
    }
    return {
      kind: 'none' as const,
      title: mode === 'hourly' ? 'Ainda não há pensões com estadia por hora' : 'Ainda não há alojamentos disponíveis',
      message: 'Quando forem publicados, aparecem aqui. Pode atualizar dentro de instantes.',
      primary: switchMode ?? { label: 'Atualizar', onPress: () => { void active.refetch(); } },
    };
  })();

  const resultsTitle = location
    ? `${mode === 'hourly' ? 'Pensões' : 'Alojamentos'} em “${location}”`
    : mode === 'hourly'
      ? 'Estadia por hora'
      : 'Todos os alojamentos';
  const countLabel = active.isLoading
    ? 'A procurar…'
    : active.error
      ? ''
      : `${hotels.length} ${hotels.length === 1 ? 'resultado' : 'resultados'}`;

  const filterButton = (
    <TouchableOpacity
      className="flex-row items-center gap-2 h-11 px-3 bg-gray-100 rounded-xl"
      onPress={() => setFilterVisible(true)}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={activeFilterCount > 0 ? `Filtros, ${activeFilterCount} ativos` : 'Filtros'}
    >
      <SlidersHorizontal size={20} color="#171717" strokeWidth={2} />
      {isWide && <Text className="text-sm font-semibold text-gray-900">Filtros</Text>}
      {activeFilterCount > 0 && (
        <View className="min-w-[20px] h-5 rounded-full bg-primary items-center justify-center px-1">
          <Text className="text-[11px] font-semibold text-white">{activeFilterCount}</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  const resultsHeader = (
    <View className="mb-4 gap-3">
      <View className="flex-row items-end justify-between gap-4">
        <View className="flex-1">
          <Text className="text-2xl font-bold text-gray-900" accessibilityRole="header" numberOfLines={2}>
            {resultsTitle}
          </Text>
          <Text className="text-sm text-gray-600 mt-1" accessibilityLiveRegion="polite">
            {countLabel}
            {active.isFetching && !active.isLoading ? ' · a atualizar…' : ''}
          </Text>
        </View>
        {!isDesktop && isWide && filterButton}
      </View>
      <SortOptions value={sort} onChange={setSort} />
    </View>
  );

  const results = (
    <SearchResults
      hotels={hotels}
      layout={isWide ? 'rows' : 'cards'}
      header={resultsHeader}
      isLoading={active.isLoading}
      isSlow={isSlow}
      isUpdating={active.isPlaceholderData}
      error={active.error}
      onRetry={() => { void active.refetch(); }}
      isRetrying={active.isRefetching}
      empty={empty}
      errorSecondary={{ label: 'Voltar ao início', onPress: () => router.replace('/(tabs)') }}
      favoriteIds={favoriteHotelIds}
      onToggleFavorite={(id) => toggleFavoriteMutation.mutate({ hotelId: id, isFavorite: favoriteHotelIds.has(id) })}
      isAuthenticated={isUserAuthenticated}
      contentPadding={isDesktop ? 0 : 20}
    />
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['top']}>
      {/* Search bar: always visible on top so the query can be changed without going back */}
      <View className="bg-white border-b border-gray-200" style={{ zIndex: 10 }}>
        <PageContainer gutter={isWide ? 24 : 12} style={{ paddingVertical: 12 }}>
          <View className="flex-row items-center gap-2">
            <TouchableOpacity
              className="w-11 h-11 items-center justify-center rounded-full"
              onPress={handleBack}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Voltar"
            >
              <ArrowLeft size={24} color="#171717" strokeWidth={2} />
            </TouchableOpacity>
            {isWide ? (
              <>
                <View className="flex-1">
                  <InlineSearchForm initialValue={location} onSearch={runSearch} />
                </View>
                <View style={{ width: 280 }}>
                  <SearchModeToggle mode={mode} onChange={changeMode} />
                </View>
              </>
            ) : (
              <>
                <Pressable
                  className="flex-1 flex-row items-center gap-2 h-11 px-3 rounded-xl bg-gray-100"
                  onPress={() => setSearchModalVisible(true)}
                  accessibilityRole="search"
                  accessibilityLabel={location ? `Pesquisa: ${location}. Alterar pesquisa` : 'Pesquisar alojamentos'}
                >
                  <Search size={18} color="#525252" />
                  <Text className="flex-1 text-base text-gray-900" numberOfLines={1}>
                    {location || 'Cidade, bairro ou nome'}
                  </Text>
                </Pressable>
                {filterButton}
              </>
            )}
          </View>
          {!isWide && (
            <View className="mt-3">
              <SearchModeToggle mode={mode} onChange={changeMode} />
            </View>
          )}
        </PageContainer>
      </View>

      {isDesktop ? (
        <PageContainer gutter={24} style={{ flex: 1, flexDirection: 'row', gap: 32, paddingTop: 24 }}>
          {/* Filters sidebar: applied as you change them, never overlapping the results */}
          <View style={{ width: SIDEBAR_WIDTH }} accessibilityRole="form" accessibilityLabel="Filtros">
            <ScrollView
              className="bg-white rounded-2xl border border-gray-200"
              contentContainerStyle={{ padding: 20 }}
              keyboardShouldPersistTaps="handled"
            >
              <View className="flex-row items-center justify-between mb-5">
                <Text className="text-lg font-bold text-gray-900" accessibilityRole="header">
                  Filtros
                </Text>
                {activeFilterCount > 0 && (
                  <TouchableOpacity
                    onPress={clearFilters}
                    className="min-h-[44px] justify-center px-2"
                    accessibilityRole="button"
                    accessibilityLabel={`Limpar ${activeFilterCount} filtros`}
                  >
                    <Text className="text-sm font-semibold text-primary">Limpar ({activeFilterCount})</Text>
                  </TouchableOpacity>
                )}
              </View>
              <FilterPanel filters={filters} onChange={setFilters} />
            </ScrollView>
          </View>
          <View className="flex-1 min-w-0">{results}</View>
        </PageContainer>
      ) : (
        <PageContainer style={{ flex: 1 }}>{results}</PageContainer>
      )}

      {!isDesktop && (
        <FilterBottomSheet
          visible={filterVisible}
          onClose={() => setFilterVisible(false)}
          initialFilters={filters}
          onApplyFilters={setFilters}
          resultsCount={hotels.length}
        />
      )}

      <SearchModal
        visible={searchModalVisible}
        onClose={() => setSearchModalVisible(false)}
        initialValue={location}
        onSearch={runSearch}
      />
    </SafeAreaView>
  );
}
