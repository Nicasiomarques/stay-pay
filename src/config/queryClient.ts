/**
 * React Query Client Configuration for React Native
 * Centralizes all query client settings and default options
 */

import { QueryClient, DefaultOptions } from '@tanstack/react-query';
import { showToast } from '@/utils';

/**
 * Default options for all queries and mutations
 * Adapted for React Native environment
 */
const queryConfig = {
  queries: {
    // Refetch when app comes to foreground (React Native specific)
    refetchOnWindowFocus: false, // Window focus doesn't apply in React Native
    refetchOnMount: 'always' as const,
    refetchOnReconnect: true, // Refetch when internet connection is restored
    // Retry failed requests
    retry: 1,
    // Stale time - how long data stays fresh (5 minutes)
    staleTime: 5 * 60 * 1000,
    // Cache time - how long unused data stays in cache (10 minutes)
    gcTime: 10 * 60 * 1000,
    // Global error handler for queries (legacy option, may not be in DefaultOptions type)
    onError: (error: unknown) => {
      const err = error as { response?: { status?: number }; message?: string };
      if (err?.response?.status === 401) {
        showToast.error('Sessão expirada. Faça login novamente');
      } else if (err?.response?.status === 403) {
        showToast.error('Acesso negado');
      } else if (err?.response?.status === 404) {
        showToast.error('Recurso não encontrado');
      } else if (err?.response?.status && err.response.status >= 500) {
        showToast.error('Erro no servidor. Tente mais tarde');
      } else if (err?.message === 'Network Error' || (typeof navigator !== 'undefined' && !navigator.onLine)) {
        showToast.error('Sem conexão. Verifique sua internet');
      }
    },
  },
  mutations: {
    // Retry failed mutations
    retry: 0,
    // Global error handler for mutations
    onError: (error: any) => {
      // Only show error if not handled by individual mutation
      // Most mutations have their own specific error messages
      if (error?.message === 'Network Error' || !navigator.onLine) {
        showToast.error('Sem conexão. Verifique sua internet');
      }
    },
  },
};

/**
 * Create Query Client instance
 */
export const queryClient = new QueryClient({
  defaultOptions: queryConfig as DefaultOptions,
});

/**
 * Query Keys Factory
 * Centralized location for all query keys to ensure consistency
 */
export const queryKeys = {
  // Hotels
  hotels: {
    all: ['hotels'] as const,
    lists: () => [...queryKeys.hotels.all, 'list'] as const,
    list: (params?: unknown) => [...queryKeys.hotels.lists(), params] as const,
    details: () => [...queryKeys.hotels.all, 'detail'] as const,
    detail: (id: number) => [...queryKeys.hotels.details(), id] as const,
    featured: () => [...queryKeys.hotels.all, 'featured'] as const,
    popular: () => [...queryKeys.hotels.all, 'popular'] as const,
    search: (location: string, params?: unknown) =>
      [...queryKeys.hotels.all, 'search', location, params] as const,
    availability: (hotelId: number, checkIn: string, checkOut: string) =>
      [...queryKeys.hotels.all, 'availability', hotelId, checkIn, checkOut] as const,
    nearby: (latitude: number, longitude: number, radius?: number) =>
      [...queryKeys.hotels.all, 'nearby', latitude, longitude, radius] as const,
  },

  // Destinations
  destinations: {
    all: ['destinations'] as const,
  },

  // Bookings
  bookings: {
    all: ['bookings'] as const,
    lists: () => [...queryKeys.bookings.all, 'list'] as const,
    list: (params?: unknown) => [...queryKeys.bookings.lists(), params] as const,
    details: () => [...queryKeys.bookings.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.bookings.details(), id] as const,
    upcoming: () => [...queryKeys.bookings.all, 'upcoming'] as const,
    completed: () => [...queryKeys.bookings.all, 'completed'] as const,
    cancelled: () => [...queryKeys.bookings.all, 'cancelled'] as const,
  },

  // Favorites
  favorites: {
    all: ['favorites'] as const,
    user: () => [...queryKeys.favorites.all, 'user'] as const,
    check: (hotelId: number) => [...queryKeys.favorites.all, 'check', hotelId] as const,
  },

  // Auth
  auth: {
    all: ['auth'] as const,
    user: () => [...queryKeys.auth.all, 'user'] as const,
  },

  // Promotions
  promotions: {
    all: ['promotions'] as const,
    deals: (limit?: number) => [...queryKeys.promotions.all, 'deals', limit] as const,
    trendingDestinations: (params?: unknown) =>
      [...queryKeys.promotions.all, 'trending-destinations', params] as const,
    lastMinuteDeals: (limit?: number) =>
      [...queryKeys.promotions.all, 'last-minute-deals', limit] as const,
  },

  // Profile
  profile: {
    all: ['profile'] as const,
    current: () => [...queryKeys.profile.all, 'current'] as const,
  },

  // Notifications
  notifications: {
    all: ['notifications'] as const,
    list: (params?: unknown) => [...queryKeys.notifications.all, 'list', params] as const,
    unreadCount: () => [...queryKeys.notifications.all, 'unread-count'] as const,
  },

  // Reviews
  reviews: {
    all: ['reviews'] as const,
    hotel: (hotelId: number, params?: unknown) => [...queryKeys.reviews.all, 'hotel', hotelId, params] as const,
  },

  // Offers
  offers: {
    all: ['offers'] as const,
    list: (params?: unknown) => [...queryKeys.offers.all, 'list', params] as const,
  },
} as const;
