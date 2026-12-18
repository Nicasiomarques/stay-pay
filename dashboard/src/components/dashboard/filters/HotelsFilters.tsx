import { DollarSign, SlidersHorizontal, LayoutGrid, Table2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SearchInput } from '@/components/ui/search-input';
import { MultiSelect } from '@/components/ui/multi-select';
import { SelectWithSearch } from '@/components/ui/select-with-search';
import { Input } from '@/components/ui/input';
import { DatePicker } from '@/components/ui/date-picker';
import { ActiveFilterChips } from './ActiveFilterChips';
import type {
  HotelFiltersState,
  HotelFiltersAction,
  ViewMode,
} from '@/types/hotel-filters';
import {
  HOTEL_CATEGORIES,
  RATING_OPTIONS,
  REVIEWS_OPTIONS,
  STATUS_OPTIONS,
} from '@/types/hotel-filters';

interface HotelsFiltersProps {
  filters: HotelFiltersState;
  dispatch: React.Dispatch<HotelFiltersAction>;
  showMoreFilters: boolean;
  onToggleMoreFilters: () => void;
  hasActiveFilters: boolean;
  activeFilterCount: number;
  onClearFilters: () => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  allAmenities: { value: string; label: string }[];
}

export function HotelsFilters({
  filters,
  dispatch,
  showMoreFilters,
  onToggleMoreFilters,
  hasActiveFilters,
  activeFilterCount,
  onClearFilters,
  viewMode,
  onViewModeChange,
  allAmenities,
}: HotelsFiltersProps) {
  const handleRemoveCategory = (cat: string) => {
    dispatch({ type: 'SET_CATEGORIES', payload: filters.categories.filter((c) => c !== cat) });
  };

  const handleRemoveAmenity = (amenity: string) => {
    dispatch({ type: 'SET_AMENITIES', payload: filters.amenities.filter((a) => a !== amenity) });
  };

  return (
    <>
      <div className="space-y-3 p-4 border-b bg-gray-50/50">
        <div className="flex flex-wrap gap-4 items-start">
          <div className="flex-1 min-w-[200px] max-w-md">
            <SearchInput
              value={filters.search}
              onChange={(v) => dispatch({ type: 'SET_SEARCH', payload: v })}
              placeholder="Pesquisar por nome ou localização..."
            />
          </div>
          <div className="w-56">
            <MultiSelect
              values={filters.categories}
              onChange={(v) => dispatch({ type: 'SET_CATEGORIES', payload: v })}
              options={HOTEL_CATEGORIES}
              placeholder="Categorias"
              emptyMessage="Nenhuma categoria"
              allLabel="Todas as categorias"
            />
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={onToggleMoreFilters}
            className={showMoreFilters ? 'border-primary text-primary' : ''}
          >
            <SlidersHorizontal className="h-4 w-4 mr-2" />
            Filtros
            {activeFilterCount > 0 && (
              <span className="ml-1.5 bg-primary text-white text-xs rounded-full px-1.5 py-0.5">
                {activeFilterCount}
              </span>
            )}
          </Button>
          {hasActiveFilters && (
            <Button variant="ghost" onClick={onClearFilters} size="sm" className="text-muted-foreground">
              Limpar filtros
            </Button>
          )}
          <div className="flex items-center gap-1 ml-auto border rounded-lg p-0.5 bg-background">
            <Button
              size="sm"
              variant={viewMode === 'table' ? 'secondary' : 'ghost'}
              onClick={() => onViewModeChange('table')}
              className="h-8 w-8 p-0"
            >
              <Table2 className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
              onClick={() => onViewModeChange('grid')}
              className="h-8 w-8 p-0"
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {showMoreFilters && (
          <div className="flex flex-wrap gap-4 pt-2 border-t border-gray-200">
            <div className="w-40">
              <SelectWithSearch
                value={String(filters.minRating)}
                onChange={(v) => dispatch({ type: 'SET_MIN_RATING', payload: Number(v) })}
                options={RATING_OPTIONS}
                placeholder="Rating mínimo"
                emptyMessage="Sem opções"
              />
            </div>
            <div className="flex items-center gap-2">
              <div className="relative w-28">
                <DollarSign className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="number"
                  min={0}
                  value={filters.priceMin}
                  onChange={(e) => dispatch({ type: 'SET_PRICE_MIN', payload: e.target.value })}
                  placeholder="Min"
                  className="pl-8 h-10"
                />
              </div>
              <span className="text-muted-foreground text-sm">—</span>
              <div className="relative w-28">
                <DollarSign className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="number"
                  min={0}
                  value={filters.priceMax}
                  onChange={(e) => dispatch({ type: 'SET_PRICE_MAX', payload: e.target.value })}
                  placeholder="Max"
                  className="pl-8 h-10"
                />
              </div>
            </div>
            <div className="w-40">
              <SelectWithSearch
                value={filters.status}
                onChange={(v) =>
                  dispatch({ type: 'SET_STATUS', payload: v as 'all' | 'active' | 'inactive' })
                }
                options={STATUS_OPTIONS}
                placeholder="Estado"
                emptyMessage="Sem opções"
              />
            </div>
            {allAmenities.length > 0 && (
              <div className="w-64">
                <MultiSelect
                  values={filters.amenities}
                  onChange={(v) => dispatch({ type: 'SET_AMENITIES', payload: v })}
                  options={allAmenities}
                  placeholder="Amenidades"
                  emptyMessage="Nenhuma amenidade"
                  allLabel="Todas"
                />
              </div>
            )}
            <div className="w-40">
              <SelectWithSearch
                value={String(filters.minReviews)}
                onChange={(v) => dispatch({ type: 'SET_MIN_REVIEWS', payload: Number(v) })}
                options={REVIEWS_OPTIONS}
                placeholder="Reviews mínimo"
                emptyMessage="Sem opções"
              />
            </div>
            <div className="flex items-center gap-2">
              <DatePicker
                value={filters.checkIn}
                onChange={(v) => dispatch({ type: 'SET_CHECK_IN', payload: v })}
                placeholder="Check-in"
                className="w-40"
              />
              <span className="text-muted-foreground text-sm">—</span>
              <DatePicker
                value={filters.checkOut}
                onChange={(v) => dispatch({ type: 'SET_CHECK_OUT', payload: v })}
                placeholder="Check-out"
                min={filters.checkIn || undefined}
                className="w-40"
              />
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant={filters.hasOffers ? 'default' : 'outline'}
                size="sm"
                onClick={() => dispatch({ type: 'SET_HAS_OFFERS', payload: !filters.hasOffers })}
                className="h-10"
              >
                Com Ofertas
              </Button>
              <Button
                variant={filters.hasBundle ? 'default' : 'outline'}
                size="sm"
                onClick={() => dispatch({ type: 'SET_HAS_BUNDLE', payload: !filters.hasBundle })}
                className="h-10"
              >
                Com Pacote
              </Button>
            </div>
          </div>
        )}
      </div>

      <ActiveFilterChips
        filters={filters}
        onRemoveSearch={() => dispatch({ type: 'SET_SEARCH', payload: '' })}
        onRemoveCategory={handleRemoveCategory}
        onRemoveRating={() => dispatch({ type: 'SET_MIN_RATING', payload: 0 })}
        onRemovePrice={() => {
          dispatch({ type: 'SET_PRICE_MIN', payload: '' });
          dispatch({ type: 'SET_PRICE_MAX', payload: '' });
        }}
        onRemoveStatus={() => dispatch({ type: 'SET_STATUS', payload: 'all' })}
        onRemoveOffers={() => dispatch({ type: 'SET_HAS_OFFERS', payload: false })}
        onRemoveBundle={() => dispatch({ type: 'SET_HAS_BUNDLE', payload: false })}
        onRemoveAmenity={handleRemoveAmenity}
        onRemoveMinReviews={() => dispatch({ type: 'SET_MIN_REVIEWS', payload: 0 })}
        onRemoveDates={() => {
          dispatch({ type: 'SET_CHECK_IN', payload: '' });
          dispatch({ type: 'SET_CHECK_OUT', payload: '' });
        }}
        onClearAll={onClearFilters}
      />
    </>
  );
}