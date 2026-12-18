import { useReducer, useState, useMemo, useCallback } from 'react';
import { useRouter } from 'next/router';
import type { Hotel } from '@/types/api';
import {
  HotelFiltersState,
  HotelFiltersAction,
  SortBy,
  SortOrder,
  ViewMode,
  INITIAL_HOTEL_FILTERS,
  ITEMS_PER_PAGE,
  getHotelCategories,
  toQueryParams,
  isServerSort,
  parseQueryParams,
  filtersReducer,
} from '@/types/hotel-filters';
import { useDebounce } from '@/hooks/useDebounce';

export function useHotelsFilters(hotels: Hotel[]) {
  const router = useRouter();

  const initialState = useMemo(() => {
    if (!router.isReady) return INITIAL_HOTEL_FILTERS;
    const parsed = parseQueryParams(router.query);
    return { ...INITIAL_HOTEL_FILTERS, ...parsed.filters };
  }, [router.isReady]);

  const [filters, dispatch] = useReducer(filtersReducer, initialState);
  const [sortBy, setSortBy] = useState<SortBy>('name');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState<Set<number>>(new Set());

  const debouncedSearch = useDebounce(filters.search, 300);
  const debouncedPriceMin = useDebounce(filters.priceMin, 300);
  const debouncedPriceMax = useDebounce(filters.priceMax, 300);

  const hasActiveFilters =
    filters.search !== '' ||
    filters.categories.length > 0 ||
    filters.minRating > 0 ||
    filters.priceMin !== '' ||
    filters.priceMax !== '' ||
    filters.status !== 'all' ||
    filters.hasOffers ||
    filters.hasBundle ||
    filters.amenities.length > 0 ||
    filters.minReviews > 0 ||
    filters.checkIn !== '' ||
    filters.checkOut !== '';

  const activeFilterCount = [
    filters.search !== '',
    filters.categories.length > 0,
    filters.minRating > 0,
    filters.priceMin !== '' || filters.priceMax !== '',
    filters.status !== 'all',
    filters.hasOffers,
    filters.hasBundle,
    filters.amenities.length > 0,
    filters.minReviews > 0,
    filters.checkIn !== '' || filters.checkOut !== '',
  ].filter(Boolean).length;

  const needsClientFilter =
    filters.status !== 'all' ||
    filters.hasOffers ||
    filters.hasBundle ||
    filters.minReviews > 0 ||
    filters.checkIn !== '' ||
    filters.checkOut !== '' ||
    !isServerSort(sortBy);

  const needsClientSort = !isServerSort(sortBy);

  const allAmenities = useMemo(() => {
    const set = new Set<string>();
    hotels.forEach((h) => h.amenities?.forEach((a) => set.add(a)));
    return Array.from(set).sort().map((a) => ({ value: a, label: a }));
  }, [hotels]);

  const queryParams = useMemo(
    () => toQueryParams(
      { ...filters, priceMin: debouncedPriceMin, priceMax: debouncedPriceMax },
      sortBy,
      sortOrder
    ),
    [filters, debouncedPriceMin, debouncedPriceMax, sortBy, sortOrder]
  );

  const clientFilteredHotels = useMemo(() => {
    if (!needsClientFilter && !needsClientSort) return hotels;

    let result = [...hotels];

    if (filters.status !== 'all') {
      result = result.filter((h) =>
        filters.status === 'active' ? h.isActive !== false : h.isActive === false
      );
    }

    if (filters.hasOffers) {
      result = result.filter((h) => h.offers && h.offers.length > 0);
    }

    if (filters.hasBundle) {
      result = result.filter((h) => !!h.bundle);
    }

    if (filters.minReviews > 0) {
      result = result.filter((h) => h.reviews >= filters.minReviews);
    }

    if (filters.checkIn && filters.checkOut) {
      const checkIn = new Date(filters.checkIn);
      const checkOut = new Date(filters.checkOut);
      result = result.filter((h) => {
        if (!h.offers || h.offers.length === 0) return true;
        return h.offers.some((offer) => {
          if (!offer.isActive) return false;
          const offerStart = new Date(offer.startDate);
          const offerEnd = new Date(offer.endDate);
          return offerStart <= checkOut && offerEnd >= checkIn;
        });
      });
    }

    if (needsClientSort) {
      result.sort((a, b) => {
        let comparison = 0;
        if (sortBy === 'name') comparison = a.name.localeCompare(b.name);
        else if (sortBy === 'location') comparison = a.location.localeCompare(b.location);
        else if (sortBy === 'reviews') comparison = a.reviews - b.reviews;
        return sortOrder === 'asc' ? comparison : -comparison;
      });
    }

    return result;
  }, [hotels, filters.status, filters.hasOffers, filters.hasBundle, filters.minReviews, filters.checkIn, filters.checkOut, sortBy, sortOrder, needsClientFilter, needsClientSort]);

  const syncToURL = useCallback(
    (newFilters: HotelFiltersState, newSortBy: SortBy, newSortOrder: SortOrder) => {
      const params: Record<string, string> = {};
      if (newFilters.search) params.search = newFilters.search;
      if (newFilters.categories.length > 0) params.categories = newFilters.categories.join(',');
      if (newFilters.minRating > 0) params.minRating = String(newFilters.minRating);
      if (newFilters.priceMin) params.priceMin = newFilters.priceMin;
      if (newFilters.priceMax) params.priceMax = newFilters.priceMax;
      if (newFilters.status !== 'all') params.status = newFilters.status;
      if (newFilters.hasOffers) params.hasOffers = 'true';
      if (newFilters.hasBundle) params.hasBundle = 'true';
if (newFilters.amenities.length > 0) params.amenities = newFilters.amenities.join(',');
    if (newFilters.minReviews > 0) params.minReviews = String(newFilters.minReviews);
    if (newFilters.checkIn) params.checkIn = newFilters.checkIn;
    if (newFilters.checkOut) params.checkOut = newFilters.checkOut;
    if (newFilters.page > 1) params.page = String(newFilters.page);
      if (newSortBy !== 'name') params.sortBy = newSortBy;
      if (newSortOrder !== 'asc') params.sortOrder = newSortOrder;

      router.replace(
        { pathname: router.pathname, query: { ...router.query, tab: 'hotels', ...params } },
        undefined,
        { shallow: true }
      );
    },
    [router]
  );

  const handleDispatch = useCallback(
    (action: HotelFiltersAction) => {
      dispatch(action);
      const newFilters = filtersReducer(filters, action);
      syncToURL(newFilters, sortBy, sortOrder);
    },
    [filters, sortBy, sortOrder, syncToURL]
  );

  const handleSort = useCallback(
    (column: SortBy) => {
      let newOrder: SortOrder;
      if (sortBy === column) {
        newOrder = sortOrder === 'asc' ? 'desc' : 'asc';
      } else {
        newOrder = 'asc';
      }
      setSortBy(column);
      setSortOrder(newOrder);
      syncToURL(filters, column, newOrder);
    },
    [sortBy, sortOrder, filters, syncToURL]
  );

  const handlePageChange = useCallback(
    (page: number) => {
      dispatch({ type: 'SET_PAGE', payload: page });
      syncToURL({ ...filters, page }, sortBy, sortOrder);
    },
    [filters, sortBy, sortOrder, syncToURL]
  );

  const clearFilters = useCallback(() => {
    dispatch({ type: 'CLEAR_ALL' });
    setSortBy('name');
    setSortOrder('asc');
    syncToURL(INITIAL_HOTEL_FILTERS, 'name', 'asc');
  }, [syncToURL]);

  const toggleCategories = (hotelId: number) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(hotelId)) next.delete(hotelId);
      else next.add(hotelId);
      return next;
    });
  };

  return {
    filters,
    dispatch: handleDispatch,
    sortBy,
    sortOrder,
    handleSort,
    currentPage: filters.page,
    setCurrentPage: handlePageChange,
    viewMode,
    setViewMode,
    showMoreFilters,
    setShowMoreFilters,
    hasActiveFilters,
    activeFilterCount,
    clearFilters,
    clientFilteredHotels,
    expandedCategories,
    toggleCategories,
    allAmenities,
    queryParams,
    needsClientFilter,
  };
}