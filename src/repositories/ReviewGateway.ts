/**
 * ReviewGateway
 * Handles all review-related API calls
 */

import { IHttpClient } from '@/lib/httpClient';
import * as DTOs from '@/types/dto';
import {
  mapReviewsDTOToReviews,
  mapRatingDistribution,
  mapMarkHelpfulDTO,
  HotelReviews,
  type MarkHelpfulResult,
} from '@/mappers';

export interface GetReviewsParams {
  page?: number;
  limit?: number;
  sortBy?: 'recent' | 'rating' | 'helpful';
}

export interface CreateReviewData {
  bookingId?: string | number;
  rating: number;
  comment: string;
}

export interface CreateReviewResult {
  reviewId: number;
}

export type { MarkHelpfulResult };

/** App sort options → backend `sortBy` values ('helpful' has no backend sort yet: newest first) */
const REVIEW_SORT: Record<NonNullable<GetReviewsParams['sortBy']>, DTOs.ReviewSortDTO> = {
  recent: 'date-desc',
  rating: 'rating-desc',
  helpful: 'date-desc',
};

export const createReviewGateway = (httpClient: IHttpClient) => {
  const getHotelReviews = async (
    hotelId: number,
    params?: GetReviewsParams
  ): Promise<HotelReviews> => {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.sortBy) queryParams.append('sortBy', REVIEW_SORT[params.sortBy]);

    const queryString = queryParams.toString();
    const url = `/hotels/${hotelId}/reviews${queryString ? `?${queryString}` : ''}`;

    // The list and the rating summary are two endpoints on the backend
    const [list, summary] = await Promise.all([
      httpClient.get<DTOs.HotelReviewsResponseDTO>(url),
      httpClient.get<DTOs.HotelRatingAverageDTO>(`/hotels/${hotelId}/reviews/average`),
    ]);

    return {
      reviews: mapReviewsDTOToReviews(list.data.reviews ?? []),
      total: list.data.meta?.total ?? summary.data.totalReviews ?? 0,
      averageRating: summary.data.averageRating ?? 0,
      ratingDistribution: mapRatingDistribution(summary.data.ratingDistribution),
    };
  };

  const createReview = async (
    hotelId: number,
    data: CreateReviewData
  ): Promise<CreateReviewResult> => {
    const bookingId = data.bookingId ? Number(data.bookingId) : undefined;
    const body: DTOs.CreateReviewRequestDTO = {
      rating: data.rating,
      comment: data.comment,
      ...(bookingId && Number.isInteger(bookingId) ? { bookingId } : {}),
    };
    const response = await httpClient.post<DTOs.CreateReviewResponseDTO>(
      `/hotels/${hotelId}/reviews`,
      body
    );

    return { reviewId: Number(response.data.review.id) };
  };

  const markReviewHelpful = async (reviewId: number): Promise<MarkHelpfulResult> => {
    const response = await httpClient.post<DTOs.MarkHelpfulResponseDTO>(
      `/reviews/${reviewId}/helpful`
    );

    return mapMarkHelpfulDTO(response.data);
  };

  return {
    getHotelReviews,
    createReview,
    markReviewHelpful,
  };
};

export type ReviewGateway = ReturnType<typeof createReviewGateway>;
