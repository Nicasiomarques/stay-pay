import type { Hotel } from './api';

export type SortBy = 'name' | 'location' | 'rating' | 'price' | 'reviews';
export type SortOrder = 'asc' | 'desc';
export type ViewMode = 'table' | 'grid';
export type StatusFilter = 'all' | 'active' | 'inactive';

export interface HotelFiltersState {
  search: string;
  categories: string[];
  minRating: number;
  priceMin: string;
  priceMax: string;
  status: StatusFilter;
  hasOffers: boolean;
  hasBundle: boolean;
  amenities: string[];
  minReviews: number;
  checkIn: string;
  checkOut: string;
  page: number;
}

export type HotelFiltersAction =
  | { type: 'SET_SEARCH'; payload: string }
  | { type: 'SET_CATEGORIES'; payload: string[] }
  | { type: 'SET_MIN_RATING'; payload: number }
  | { type: 'SET_PRICE_MIN'; payload: string }
  | { type: 'SET_PRICE_MAX'; payload: string }
  | { type: 'SET_STATUS'; payload: StatusFilter }
  | { type: 'SET_HAS_OFFERS'; payload: boolean }
  | { type: 'SET_HAS_BUNDLE'; payload: boolean }
  | { type: 'SET_AMENITIES'; payload: string[] }
  | { type: 'SET_MIN_REVIEWS'; payload: number }
  | { type: 'SET_CHECK_IN'; payload: string }
  | { type: 'SET_CHECK_OUT'; payload: string }
  | { type: 'SET_PAGE'; payload: number }
  | { type: 'CLEAR_ALL' }
  | { type: 'HYDRATE'; payload: Partial<HotelFiltersState> };

export interface HotelFiltersQuery {
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  amenities?: string[];
  categories?: string[];
  sortBy?: string;
  page?: number;
  limit?: number;
}

export const HOTEL_CATEGORIES = [
  { value: 'hotel', label: 'Hotel' },
  { value: 'pensao', label: 'Pensão' },
  { value: 'luxury', label: 'Luxo' },
  { value: 'resort', label: 'Resort' },
  { value: 'inn', label: 'Pousada' },
  { value: 'budget', label: 'Económico' },
  { value: 'boutique', label: 'Boutique' },
  { value: 'business', label: 'Negócios' },
];

export const RATING_OPTIONS = [
  { value: '0', label: 'Qualquer rating' },
  { value: '3', label: 'Mín. 3 estrelas' },
  { value: '4', label: 'Mín. 4 estrelas' },
  { value: '4.5', label: 'Mín. 4.5 estrelas' },
  { value: '5', label: 'Mín. 5 estrelas' },
];

export const REVIEWS_OPTIONS = [
  { value: '0', label: 'Qualquer' },
  { value: '5', label: 'Mín. 5 reviews' },
  { value: '10', label: 'Mín. 10 reviews' },
  { value: '50', label: 'Mín. 50 reviews' },
  { value: '100', label: 'Mín. 100 reviews' },
];

export const STATUS_OPTIONS = [
  { value: 'all', label: 'Todos' },
  { value: 'active', label: 'Ativos' },
  { value: 'inactive', label: 'Inativos' },
];

export const ITEMS_PER_PAGE = 10;

export const INITIAL_HOTEL_FILTERS: HotelFiltersState = {
  search: '',
  categories: [],
  minRating: 0,
  priceMin: '',
  priceMax: '',
  status: 'all',
  hasOffers: false,
  hasBundle: false,
  amenities: [],
  minReviews: 0,
  checkIn: '',
  checkOut: '',
  page: 1,
};

export const CATEGORY_COLORS: Record<string, string> = {
  hotel: 'bg-blue-100 text-blue-700',
  pensao: 'bg-pink-100 text-pink-700',
  luxury: 'bg-amber-100 text-amber-700',
  resort: 'bg-emerald-100 text-emerald-700',
  inn: 'bg-orange-100 text-orange-700',
  budget: 'bg-slate-100 text-slate-700',
  boutique: 'bg-rose-100 text-rose-700',
  business: 'bg-cyan-100 text-cyan-700',
};

export const getCategoryColor = (category: string): string => {
  return CATEGORY_COLORS[category.toLowerCase()] || 'bg-gray-100 text-gray-700';
};

export const getHotelCategories = (hotel: Hotel): string[] => {
  if (hotel.categories && hotel.categories.length > 0) return hotel.categories;
  if (hotel.category) return [hotel.category];
  return ['hotel'];
};

const SORT_MAP: Record<string, string> = {
  'price-asc': 'price-asc',
  'price-desc': 'price-desc',
  'rating-asc': 'rating',
  'rating-desc': 'rating',
  'name-asc': 'price-asc',
  'name-desc': 'price-asc',
  'location-asc': 'price-asc',
  'location-desc': 'price-asc',
  'reviews-asc': 'rating',
  'reviews-desc': 'rating',
};

const SERVER_SORT_KEYS = new Set(['price', 'rating']);

export function toQueryParams(filters: HotelFiltersState, sortBy: SortBy, sortOrder: SortOrder): HotelFiltersQuery {
  const params: HotelFiltersQuery = {};

  if (filters.search) params.location = filters.search;
  if (filters.minRating > 0) params.minRating = filters.minRating;
  if (filters.priceMin) {
    const v = parseFloat(filters.priceMin);
    if (!isNaN(v)) params.minPrice = v;
  }
  if (filters.priceMax) {
    const v = parseFloat(filters.priceMax);
    if (!isNaN(v)) params.maxPrice = v;
  }
  if (filters.categories.length > 0) params.categories = filters.categories;
  if (filters.amenities.length > 0) params.amenities = filters.amenities;
  if (SERVER_SORT_KEYS.has(sortBy)) {
    if (sortBy === 'price') params.sortBy = sortOrder === 'desc' ? 'price-desc' : 'price-asc';
    else if (sortBy === 'rating') params.sortBy = 'rating';
  }
  params.page = filters.page;
  params.limit = ITEMS_PER_PAGE;

  return params;
}

export function isServerSort(sortBy: SortBy): boolean {
  return SERVER_SORT_KEYS.has(sortBy);
}

export function parseQueryParams(query: Record<string, string | string[] | undefined>): { filters: Partial<HotelFiltersState>; sortBy?: SortBy; sortOrder?: SortOrder } {
  const filters: Partial<HotelFiltersState> = {};
  let sortBy: SortBy | undefined;
  let sortOrder: SortOrder | undefined;
  if (query.search) filters.search = String(query.search);
  if (query.categories) {
    const cats = Array.isArray(query.categories) ? query.categories : query.categories.split(',');
    filters.categories = cats;
  }
  if (query.minRating) filters.minRating = Number(query.minRating) || 0;
  if (query.priceMin) filters.priceMin = String(query.priceMin);
  if (query.priceMax) filters.priceMax = String(query.priceMax);
  if (query.status && ['all', 'active', 'inactive'].includes(String(query.status))) {
    filters.status = String(query.status) as StatusFilter;
  }
  if (query.hasOffers === 'true') filters.hasOffers = true;
  if (query.hasBundle === 'true') filters.hasBundle = true;
  if (query.amenities) {
    const amenities = Array.isArray(query.amenities) ? query.amenities : query.amenities.split(',');
    filters.amenities = amenities;
  }
  if (query.minReviews) filters.minReviews = Number(query.minReviews) || 0;
  if (query.checkIn) filters.checkIn = String(query.checkIn);
  if (query.checkOut) filters.checkOut = String(query.checkOut);
  if (query.page) filters.page = Number(query.page) || 1;
  if (query.sortBy) sortBy = String(query.sortBy) as SortBy;
  if (query.sortOrder) sortOrder = String(query.sortOrder) as SortOrder;
  return { filters, sortBy, sortOrder };
}

export function filtersReducer(state: HotelFiltersState, action: HotelFiltersAction): HotelFiltersState {
  switch (action.type) {
    case 'SET_SEARCH':
      return { ...state, search: action.payload, page: 1 };
    case 'SET_CATEGORIES':
      return { ...state, categories: action.payload, page: 1 };
    case 'SET_MIN_RATING':
      return { ...state, minRating: action.payload, page: 1 };
    case 'SET_PRICE_MIN':
      return { ...state, priceMin: action.payload, page: 1 };
    case 'SET_PRICE_MAX':
      return { ...state, priceMax: action.payload, page: 1 };
    case 'SET_STATUS':
      return { ...state, status: action.payload, page: 1 };
    case 'SET_HAS_OFFERS':
      return { ...state, hasOffers: action.payload, page: 1 };
    case 'SET_HAS_BUNDLE':
      return { ...state, hasBundle: action.payload, page: 1 };
    case 'SET_AMENITIES':
      return { ...state, amenities: action.payload, page: 1 };
    case 'SET_MIN_REVIEWS':
      return { ...state, minReviews: action.payload, page: 1 };
    case 'SET_CHECK_IN':
      return { ...state, checkIn: action.payload, page: 1 };
    case 'SET_CHECK_OUT':
      return { ...state, checkOut: action.payload, page: 1 };
    case 'SET_PAGE':
      return { ...state, page: action.payload };
    case 'CLEAR_ALL':
      return { ...INITIAL_HOTEL_FILTERS };
    case 'HYDRATE':
      return { ...INITIAL_HOTEL_FILTERS, ...action.payload };
    default:
      return state;
  }
}