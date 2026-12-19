/**
 * Filter helpers shared by the mobile sheet and the desktop sidebar.
 */

import { DEFAULT_FILTERS, FilterState } from '@/types/filters';

/**
 * Number of filters the user changed from the defaults, counting only the filters that
 * useFilteredHotels actually applies. (The previous count treated every array/number as
 * active, so it showed "4 ativos" right after applying untouched filters.)
 */
export function countActiveFilters(filters: FilterState | null): number {
  if (!filters) return 0;
  let count = 0;
  const isPensao = filters.propertyTypes.includes('pensao');

  // 'pensao' alone is the "Por hora" mode, not a filter
  if (filters.propertyTypes.some((t) => t !== 'pensao')) count += 1;
  if (
    !isPensao &&
    (filters.priceRange[0] !== DEFAULT_FILTERS.priceRange[0] ||
      filters.priceRange[1] !== DEFAULT_FILTERS.priceRange[1])
  ) {
    count += 1;
  }
  if (filters.minRating > 0) count += 1;
  if (!isPensao && filters.guestCapacity) count += 1;
  if (!isPensao && filters.workFriendly) count += 1;
  if (!isPensao && filters.amenities.length > 0) count += 1;

  if (isPensao) {
    const p = filters.pensaoFilters;
    if (p.duration) count += 1;
    if (p.privacyOptions.length > 0) count += 1;
    if (p.amenities.length > 0) count += 1;
    if (p.roomTheme) count += 1;
    if (p.availability) count += 1;
  }
  return count;
}

export type SearchMode = 'hotels' | 'hourly';

/** "Por hora" is the pensão property type; "Hotéis" is everything else */
export function modeFromFilters(filters: FilterState): SearchMode {
  return filters.propertyTypes.includes('pensao') ? 'hourly' : 'hotels';
}

export function filtersForMode(filters: FilterState, mode: SearchMode): FilterState {
  if (mode === modeFromFilters(filters)) return filters;
  return mode === 'hourly'
    ? { ...filters, propertyTypes: ['pensao'] }
    : { ...filters, propertyTypes: [], pensaoFilters: DEFAULT_FILTERS.pensaoFilters };
}
