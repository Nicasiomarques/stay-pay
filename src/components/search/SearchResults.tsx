/**
 * SearchResults
 * Results list with explicit loading, slow-connection, error and empty states.
 * Every non-result state offers a next step (retry, clear filters, see everything…).
 */

import { View, Text, FlatList, ActivityIndicator } from 'react-native';
import type { ReactElement } from 'react';
import { CloudOff, SearchX, SlidersHorizontal, Building2 } from 'lucide-react-native';
import { HotelCardLarge } from '@/components/home';
import { SkeletonBookingCard } from '@/components/skeletons';
import { StateMessage } from '@/components/layout/StateMessage';
import { Button } from '@/components/ui/button';
import { getApiErrorMessage } from '@/utils';
import { colors } from '@theme';
import { HotelResultCard } from './HotelResultCard';
import type { Hotel } from '@/types';

export interface EmptyAction {
  label: string;
  onPress: () => void;
}

interface SearchResultsProps {
  hotels: Hotel[];
  layout: 'rows' | 'cards';
  header?: ReactElement;
  isLoading: boolean;
  isSlow: boolean;
  isUpdating: boolean;
  error: unknown;
  onRetry: () => void;
  isRetrying: boolean;
  empty: { title: string; message: string; primary?: EmptyAction; secondary?: EmptyAction; kind: 'filters' | 'search' | 'none' };
  errorSecondary: EmptyAction;
  favoriteIds: Set<number>;
  onToggleFavorite: (hotelId: number) => void;
  isAuthenticated: boolean | null;
  contentPadding: number;
}

const EMPTY_ICONS = { filters: SlidersHorizontal, search: SearchX, none: Building2 };

export function SearchResults(props: SearchResultsProps) {
  const { hotels, layout, header, isLoading, isSlow, isUpdating, error, onRetry, isRetrying, empty } = props;
  const padding = { paddingHorizontal: props.contentPadding, paddingTop: 16, paddingBottom: 48 };

  if (isLoading) {
    return (
      <View style={padding}>
        {header}
        <View className="flex-row items-center gap-2 mb-4" accessibilityLiveRegion="polite">
          <ActivityIndicator size="small" color={colors.primary} />
          <Text className="text-sm text-gray-600">A procurar alojamentos…</Text>
        </View>
        {isSlow && (
          <View className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4" accessibilityRole="alert">
            <Text className="text-sm font-semibold text-gray-900">Está a demorar mais do que o habitual</Text>
            <Text className="text-sm text-gray-700 mt-1 mb-3">
              A ligação pode estar lenta. Pode esperar ou tentar de novo.
            </Text>
            <View className="self-start">
              <Button size="sm" variant="outline" onPress={onRetry}>
                Tentar novamente
              </Button>
            </View>
          </View>
        )}
        <SkeletonBookingCard />
        <SkeletonBookingCard />
      </View>
    );
  }

  if (error) {
    return (
      <View style={[padding, { flex: 1 }]}>
        {header}
        <StateMessage
          tone="error"
          icon={CloudOff}
          title="Não foi possível carregar os resultados"
          message={getApiErrorMessage(error, 'Verifique a ligação e tente novamente.')}
          primaryAction={{ label: 'Tentar novamente', onPress: onRetry, loading: isRetrying }}
          secondaryAction={props.errorSecondary}
        />
      </View>
    );
  }

  return (
    <FlatList
      data={hotels}
      keyExtractor={(item) => item.id.toString()}
      ListHeaderComponent={header}
      renderItem={({ item }) =>
        layout === 'rows' ? (
          <HotelResultCard
            hotel={item}
            isFavorite={props.favoriteIds.has(item.id)}
            onFavoritePress={() => props.onToggleFavorite(item.id)}
            isAuthenticated={props.isAuthenticated}
          />
        ) : (
          <HotelCardLarge
            id={item.id}
            name={item.name}
            location={item.location}
            image={item.image}
            rating={item.rating}
            reviews={item.reviews}
            price={item.price}
            amenities={item.amenities}
            maxGuests={item.rooms?.length ? Math.max(...item.rooms.map((r) => r.capacity)) : undefined}
            isFavorite={props.favoriteIds.has(item.id)}
            onFavoritePress={() => props.onToggleFavorite(item.id)}
            isAuthenticated={props.isAuthenticated}
            category={item.category}
            pensaoDetails={item.pensaoDetails}
          />
        )
      }
      contentContainerStyle={padding}
      style={isUpdating ? { opacity: 0.6 } : undefined}
      showsVerticalScrollIndicator={layout === 'rows'}
      ListEmptyComponent={
        <StateMessage
          icon={EMPTY_ICONS[empty.kind]}
          title={empty.title}
          message={empty.message}
          primaryAction={empty.primary}
          secondaryAction={empty.secondary}
        />
      }
    />
  );
}
