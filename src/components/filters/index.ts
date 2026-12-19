/**
 * Filter Components Index
 * Export all filter components for easy importing
 */

export { FilterBottomSheet } from './FilterBottomSheet';
export { PriceRangeSlider } from './PriceRangeSlider';
export { PropertyTypeGrid } from './PropertyTypeGrid';
export { AmenitiesCheckboxes } from './AmenitiesCheckboxes';
export { QuickFilterChips } from './QuickFilterChips';
export { AnimatedFilterChip } from './AnimatedFilterChip';

// Novos filtros essenciais (baseado em Booking.com e Airbnb 2024-2025)
export { BookingOptionsToggles } from './BookingOptionsToggles';
export { StarRatingFilter } from './StarRatingFilter';
export { DistanceFilter } from './DistanceFilter';
export { WorkFriendlyFilter } from './WorkFriendlyFilter';

// Filtros específicos para Pensões (estadia por hora) - Mercado Angolano
export { PensaoFilters, DEFAULT_PENSAO_FILTERS } from './PensaoFilters';
export type { PensaoFilterState } from './PensaoFilters';
export { FilterPanel } from './FilterPanel';
