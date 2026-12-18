/**
 * useOffers Hook
 * React Query hooks for special offers queries
 */

import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import { getOffersGateway } from '@/config/dependencies';
import { queryKeys } from '@/config/queryClient';
import { Offer } from '@/types/offer';

interface OffersParams {
  page?: number;
  limit?: number;
}

/**
 * Hook to fetch special offers list with optional pagination
 */
export const useOffers = (
  params?: OffersParams,
  options?: Omit<UseQueryOptions<{ offers: Offer[]; meta?: any }>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: queryKeys.offers.list(params),
    queryFn: () => getOffersGateway().getOffers(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });
};