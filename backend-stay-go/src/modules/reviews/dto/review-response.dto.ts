import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class UserDto {
  @ApiProperty({ description: 'User ID' })
  id: number;

  @ApiProperty({ description: 'User name' })
  name: string;

  @ApiPropertyOptional({ description: 'User avatar URL' })
  avatar?: string;
}

export class ReviewDto {
  @ApiProperty({ description: 'Review ID' })
  id: number;

  @ApiProperty({ description: 'Rating (1-5)' })
  rating: number;

  @ApiProperty({ description: 'Review comment' })
  comment: string;

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt: string;

  @ApiProperty({ description: 'Last update timestamp' })
  updatedAt: string;

  @ApiProperty({ description: 'Hotel ID' })
  hotelId: number;

  @ApiProperty({ description: 'How many users found this review helpful' })
  helpfulCount: number;

  @ApiProperty({ description: 'Review author' })
  user: UserDto;
}

class ReviewsMeta {
  @ApiProperty({ description: 'Total number of reviews' })
  total: number;

  @ApiProperty({ description: 'Current page' })
  page: number;

  @ApiProperty({ description: 'Items per page' })
  perPage: number;

  @ApiProperty({ description: 'Total number of pages' })
  totalPages: number;
}

export class ReviewsListResponseDto {
  @ApiProperty({ description: 'List of reviews', type: [ReviewDto] })
  reviews: ReviewDto[];

  @ApiProperty({ description: 'Pagination metadata' })
  meta: ReviewsMeta;
}

export class ReviewResponseDto {
  @ApiProperty({ description: 'Created review', type: ReviewDto })
  review: ReviewDto;
}

export class RatingDistribution {
  @ApiProperty({ description: 'Number of 5-star reviews' })
  5: number;

  @ApiProperty({ description: 'Number of 4-star reviews' })
  4: number;

  @ApiProperty({ description: 'Number of 3-star reviews' })
  3: number;

  @ApiProperty({ description: 'Number of 2-star reviews' })
  2: number;

  @ApiProperty({ description: 'Number of 1-star reviews' })
  1: number;
}

export class RatingAverageDto {
  @ApiProperty({ description: 'Average rating (null if no reviews)' })
  averageRating: number | null;

  @ApiProperty({ description: 'Total number of reviews' })
  totalReviews: number;

  @ApiProperty({ description: 'Rating distribution' })
  ratingDistribution: RatingDistribution;
}

export class ReviewDetailDto extends ReviewDto {
  @ApiProperty({ description: 'Hotel name' })
  hotelName: string;
}

export class ReviewDetailResponseDto {
  @ApiProperty({ description: 'Review details', type: ReviewDetailDto })
  review: ReviewDetailDto;
}
