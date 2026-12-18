/**
 * Data Transfer Objects (DTOs) for Reviews API responses
 * These types represent the raw data structure from the API
 */

/** Review as returned by the backend (GET /hotels/:id/reviews, POST /hotels/:id/reviews) */
export interface ReviewUserDTO {
  id: number;
  name: string;
  avatar?: string;
}

export interface ReviewDTO {
  id: number;
  hotelId: number;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
  helpfulCount: number;
  /** Whether the current user already marked it helpful (only when the API sends it) */
  votedByMe?: boolean;
  user: ReviewUserDTO;
}

export interface RatingDistributionDTO {
  5: number;
  4: number;
  3: number;
  2: number;
  1: number;
}

/** GET /hotels/:hotelId/reviews */
export interface HotelReviewsResponseDTO {
  reviews: ReviewDTO[];
  meta: { total: number; page: number; perPage: number; totalPages: number };
}

/** GET /hotels/:hotelId/reviews/average */
export interface HotelRatingAverageDTO {
  averageRating: number;
  totalReviews: number;
  ratingDistribution: RatingDistributionDTO;
}

/** Backend sort keys (ListReviewsDto.sortBy) */
export type ReviewSortDTO = 'date-desc' | 'date-asc' | 'rating-desc' | 'rating-asc';

export interface CreateReviewRequestDTO {
  bookingId?: number;
  rating: number;
  comment: string;
}

export interface CreateReviewResponseDTO {
  review: ReviewDTO;
}

/** POST /reviews/:id/helpful — idempotent per user. Older API versions omit `votedByMe`. */
export interface MarkHelpfulResponseDTO {
  helpfulCount: number;
  votedByMe?: boolean;
}
