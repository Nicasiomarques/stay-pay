/**
 * useReviews Hook
 * React Query hooks for review queries and mutations
 */

import {
  useQuery,
  useMutation,
  useQueryClient,
  UseQueryOptions,
  UseMutationOptions,
} from '@tanstack/react-query';
import { getReviewGateway } from '@/config/dependencies';
import { queryKeys } from '@/config/queryClient';
import { HotelReviews } from '@/mappers';
import {
  GetReviewsParams,
  CreateReviewData,
  CreateReviewResult,
  MarkHelpfulResult,
} from '@/repositories/ReviewGateway';
import { showToast, getApiErrorMessage } from '@/utils';

/**
 * Hook to fetch hotel reviews
 */
export const useHotelReviews = (
  hotelId: number,
  params?: GetReviewsParams,
  options?: Omit<UseQueryOptions<HotelReviews>, 'queryKey' | 'queryFn'>
) => {
  return useQuery({
    queryKey: queryKeys.reviews.hotel(hotelId, params),
    queryFn: () => getReviewGateway().getHotelReviews(hotelId, params),
    enabled: hotelId > 0,
    ...options,
  });
};

/**
 * Hook to create a review
 */
export const useCreateReview = (
  hotelId: number,
  options?: UseMutationOptions<CreateReviewResult, Error, CreateReviewData>
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateReviewData) => getReviewGateway().createReview(hotelId, data),
    onSuccess: () => {
      // Invalidate reviews queries for this hotel
      queryClient.invalidateQueries({ queryKey: queryKeys.reviews.hotelAll(hotelId) });
      // The booking can no longer be reviewed (canReview comes from the API)
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
      // Also invalidate hotel detail to update rating
      queryClient.invalidateQueries({ queryKey: queryKeys.hotels.detail(hotelId) });
      showToast.success('Avaliação enviada com sucesso');
    },
    onError: (error) => {
      showToast.error(
        getApiErrorMessage(error, 'Erro ao enviar avaliação', {
          409: 'Já avaliou esta estadia.',
        })
      );
    },
    ...options,
  });
};

/**
 * Hook to mark a review as helpful (idempotent per user).
 * Patches the cached review lists of the hotel with the new count and the voted state
 * instead of refetching (the list may not carry `votedByMe`).
 */
export const useMarkReviewHelpful = (
  hotelId: number,
  options?: UseMutationOptions<MarkHelpfulResult, Error, number>
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reviewId: number) => getReviewGateway().markReviewHelpful(reviewId),
    onSuccess: (result, reviewId) => {
      queryClient.setQueriesData<HotelReviews>(
        { queryKey: queryKeys.reviews.hotelAll(hotelId) },
        (data) =>
          data && {
            ...data,
            reviews: data.reviews.map((review) =>
              review.id === reviewId
                ? { ...review, helpful: result.helpfulCount, votedByMe: result.votedByMe }
                : review
            ),
          }
      );
    },
    onError: (error) => {
      showToast.error(
        getApiErrorMessage(error, 'Erro ao marcar avaliação como útil', {
          401: 'Inicie sessão para marcar avaliações como úteis',
        })
      );
    },
    ...options,
  });
};
