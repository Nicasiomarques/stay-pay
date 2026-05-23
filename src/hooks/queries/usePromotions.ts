/**
 * usePromotions Hook
 * React Query hooks for promotion-related queries
 */

import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import { getPromotionGateway } from '@/config/dependencies';
import { queryKeys } from '@/config/queryClient';
import { Deal, TrendingDestination, LastMinuteDeal } from '@/types';
import { TrendingDestinationsParams } from '@/repositories/PromotionGateway';

/**
 * Hook to fetch special deals
 */
export const useDeals = (
  limit?: number,
  options?: Omit<UseQueryOptions<Deal[]>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: queryKeys.promotions.deals(limit),
    queryFn: () => getPromotionGateway().getDeals(limit),
    ...options,
  });
};

/**
 * Hook to fetch trending destinations
 */
export const useTrendingDestinations = (
  params?: TrendingDestinationsParams,
  options?: Omit<UseQueryOptions<TrendingDestination[]>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: queryKeys.promotions.trendingDestinations(params),
    queryFn: () => getPromotionGateway().getTrendingDestinations(params),
    ...options,
  });
};

/**
 * Hook to fetch last minute deals
 * Refetches more frequently since deals expire
 * 
 * NOTE: This endpoint is not implemented in the real backend (NestJS).
 * It only exists in MirageJS mock. Returns empty array when using real API.
 */
export const useLastMinuteDeals = (
  limit?: number,
  options?: Omit<UseQueryOptions<LastMinuteDeal[]>, 'queryKey' | 'queryFn'>
) => {
  // Check if using real API (not MirageJS)
  const isRealAPI = !__DEV__ || process.env.EXPO_PUBLIC_USE_REAL_API === 'true';
  
  return useQuery({
    queryKey: queryKeys.promotions.lastMinuteDeals(limit),
    queryFn: async () => {
      if (isRealAPI) {
        console.log('[useLastMinuteDeals] Endpoint not available in real API, returning empty array');
        return [] as LastMinuteDeal[];
      }
      return getPromotionGateway().getLastMinuteDeals(limit);
    },
    // Refetch more frequently since deals expire
    staleTime: 60 * 1000, // 1 minute
    ...options,
  });
};
