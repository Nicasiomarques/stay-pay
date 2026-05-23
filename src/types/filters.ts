/**
 * Filter Types
 * Type definitions for hotel search filters
 */

import { PensaoFilterState, DEFAULT_PENSAO_FILTERS } from '@/components/filters/PensaoFilters';

export interface FilterState {
  destinationType: string | null;
  priceRange: [number, number];
  propertyTypes: string[];
  amenities: string[];
  minRating: number;
  rooms: number;
  beds: number;
  guestCapacity?: number;
  // Filtros essenciais (baseado em Booking.com e Airbnb)
  freeCancellation: boolean;
  breakfastIncluded: boolean;
  distanceFromCenter?: number; // em km
  starRating: number[]; // classificação por estrelas (1-5)
  workFriendly: boolean; // para trabalho remoto
  workAmenities: string[]; // amenidades de trabalho selecionadas
  instantBooking: boolean; // reserva instantânea
  // Filtros de Pensão (estadia por hora)
  pensaoFilters: PensaoFilterState;
}

export { PensaoFilterState };

export interface QuickFilter {
  id: string;
  label: string;
  filterKey: keyof FilterState;
  value: any;
}

export interface FilterOption {
  id: string;
  label: string;
  icon?: string;
  group?: string;
}

export interface PropertyType {
  id: string;
  label: string;
  iconName: string;
}

export interface AmenityCategory {
  id: string;
  label: string;
  amenities: FilterOption[];
}

export const DEFAULT_FILTERS: FilterState = {
  destinationType: null,
  priceRange: [20, 680],
  propertyTypes: [],
  amenities: [],
  minRating: 0,
  rooms: 2,
  beds: 2,
  guestCapacity: undefined,
  // Filtros essenciais
  freeCancellation: false,
  breakfastIncluded: false,
  distanceFromCenter: undefined,
  starRating: [],
  workFriendly: false,
  workAmenities: [],
  instantBooking: false,
  // Filtros de Pensão
  pensaoFilters: DEFAULT_PENSAO_FILTERS,
};
