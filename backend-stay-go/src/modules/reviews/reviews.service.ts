import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { Prisma } from '@generated/prisma/client';
import { PrismaService } from '@config/prisma/prisma.service';
import { CacheService } from '@config/cache/cache.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { ListReviewsDto, SortByEnum } from './dto/list-reviews.dto';
import {
  ReviewsListResponseDto,
  ReviewResponseDto,
  RatingAverageDto,
  ReviewDetailResponseDto,
  ReviewDto,
} from './dto/review-response.dto';

type ReviewWithUser = Prisma.ReviewGetPayload<{
  include: { user: { select: { id: true; name: true; avatar: true } } };
}>;

@Injectable()
export class ReviewsService {
  private readonly logger = new Logger(ReviewsService.name);
  private readonly CACHE_TTL_REVIEWS = 60; // 60 seconds for reviews
  private readonly CACHE_TTL_RATING = 60; // 60 seconds for rating average

  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  async getReviewsByHotel(hotelId: number, query: ListReviewsDto): Promise<ReviewsListResponseDto> {
    // Check if hotel exists
    const hotelExists = await this.prisma.hotel.findUnique({
      where: { id: hotelId },
      select: { id: true },
    });

    if (!hotelExists) {
      throw new NotFoundException('Hotel não encontrado');
    }

    const cacheKey = `reviews:hotel:${hotelId}:${JSON.stringify(query)}`;
    const cached = this.cache.get<ReviewsListResponseDto>(cacheKey);

    if (cached) {
      this.logger.debug(`Cache hit for reviews:hotel:${hotelId}`);
      return cached;
    }

    this.logger.debug(`Cache miss for reviews:hotel:${hotelId}`);

    const { page = 1, limit = 10, sortBy = SortByEnum.DATE_DESC } = query;
    const skip = (page - 1) * limit;

    const [reviews, total] = await Promise.all([
      this.prisma.review.findMany({
        where: { hotelId },
        skip,
        take: limit,
        orderBy: this.buildOrderBy(sortBy),
        include: {
          user: {
            select: {
              id: true,
              name: true,
              avatar: true,
            },
          },
        },
      }),
      this.prisma.review.count({ where: { hotelId } }),
    ]);

    const response: ReviewsListResponseDto = {
      reviews: this.mapToDTOs(reviews),
      meta: {
        total,
        page,
        perPage: limit,
        totalPages: Math.ceil(total / limit),
      },
    };

    this.cache.set(cacheKey, response, this.CACHE_TTL_REVIEWS);
    this.logger.debug(`Cached response for key: ${cacheKey}`);

    return response;
  }

  async getAverageRating(hotelId: number): Promise<RatingAverageDto> {
    // Check if hotel exists
    const hotelExists = await this.prisma.hotel.findUnique({
      where: { id: hotelId },
      select: { id: true },
    });

    if (!hotelExists) {
      throw new NotFoundException('Hotel não encontrado');
    }

    const cacheKey = `rating:hotel:${hotelId}`;
    const cached = this.cache.get<RatingAverageDto>(cacheKey);

    if (cached) {
      this.logger.debug(`Cache hit for rating:hotel:${hotelId}`);
      return cached;
    }

    this.logger.debug(`Cache miss for rating:hotel:${hotelId}`);

    const reviews = await this.prisma.review.findMany({
      where: { hotelId },
      select: { rating: true },
    });

    const totalReviews = reviews.length;
    const averageRating =
      totalReviews > 0
        ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1))
        : null;

    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach((r) => {
      distribution[r.rating as keyof typeof distribution]++;
    });

    const response: RatingAverageDto = {
      averageRating,
      totalReviews,
      ratingDistribution: distribution,
    };

    this.cache.set(cacheKey, response, this.CACHE_TTL_RATING);
    this.logger.debug(`Cached response for key: ${cacheKey}`);

    return response;
  }

  async createReview(
    hotelId: number,
    createReviewDto: CreateReviewDto,
    userId: number,
    bookingId?: number,
  ): Promise<ReviewResponseDto> {
    // Check if hotel exists
    const hotelExists = await this.prisma.hotel.findUnique({
      where: { id: hotelId },
      select: { id: true },
    });

    if (!hotelExists) {
      throw new NotFoundException('Hotel não encontrado');
    }

    // If bookingId is provided, validate the booking
    if (bookingId) {
      const booking = await this.prisma.booking.findFirst({
        where: {
          id: bookingId,
          userId,
          hotelId,
          status: 'COMPLETED', // Only allow reviews for completed bookings
          checkOut: { lte: new Date() }, // Booking must be completed (check-out passed)
        },
      });

      if (!booking) {
        throw new ForbiddenException('Você só pode avaliar após completar uma reserva neste hotel');
      }

      // Check if user already reviewed this specific booking
      const existingReviewForBooking = await this.prisma.review.findUnique({
        where: { bookingId },
      });

      if (existingReviewForBooking) {
        throw new ConflictException('Você já avaliou esta reserva');
      }
    } else {
      // Without a bookingId the user must still have stayed at the hotel:
      // a COMPLETED booking, or a CONFIRMED one whose check-out already passed.
      const now = new Date();
      const stay = await this.prisma.booking.findFirst({
        where: {
          userId,
          hotelId,
          OR: [{ status: 'COMPLETED' }, { status: 'CONFIRMED', checkOut: { lt: now } }],
        },
        select: { id: true },
      });

      if (!stay) {
        throw new ForbiddenException(
          'Só pode avaliar um hotel depois de concluir uma estadia nele',
        );
      }

      // One review per hotel when no specific booking is given
      const existingReview = await this.prisma.review.findUnique({
        where: {
          hotelId_userId: {
            hotelId,
            userId,
          },
        },
      });

      if (existingReview) {
        throw new ConflictException('Você já criou uma avaliação para este hotel');
      }
    }

    const review = await this.prisma.review.create({
      data: {
        hotelId,
        userId,
        bookingId: bookingId || null,
        rating: createReviewDto.rating,
        comment: createReviewDto.comment,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
    });

    // Invalidate rating cache
    this.cache.del(`rating:hotel:${hotelId}`);

    // Invalidate reviews list cache
    this.cache.delPattern(`reviews:hotel:${hotelId}:`);

    // Update hotel rating automatically
    await this.updateHotelRating(hotelId);

    this.logger.debug(`Created review ${review.id} for hotel ${hotelId}`);

    return { review: this.mapToDTO(review) };
  }

  async getReviewById(id: number): Promise<ReviewDetailResponseDto> {
    const review = await this.prisma.review.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        hotel: {
          select: {
            name: true,
          },
        },
      },
    });

    if (!review) {
      throw new NotFoundException('Avaliação não encontrada');
    }

    return {
      review: {
        ...this.mapToDTO(review),
        hotelName: review.hotel.name,
      },
    };
  }

  async updateReview(
    id: number,
    updateReviewDto: UpdateReviewDto,
    userId: number,
  ): Promise<ReviewResponseDto> {
    const review = await this.prisma.review.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
    });

    if (!review) {
      throw new NotFoundException('Avaliação não encontrada');
    }

    if (review.userId !== userId) {
      throw new ForbiddenException('Você não tem permissão para editar esta avaliação');
    }

    const updatedReview = await this.prisma.review.update({
      where: { id },
      data: {
        ...(updateReviewDto.rating && { rating: updateReviewDto.rating }),
        ...(updateReviewDto.comment && { comment: updateReviewDto.comment }),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
    });

    // Invalidate caches
    this.cache.del(`rating:hotel:${review.hotelId}`);
    this.cache.delPattern(`reviews:hotel:${review.hotelId}:`);

    // Update hotel rating automatically
    await this.updateHotelRating(review.hotelId);

    this.logger.debug(`Updated review ${id}`);

    return { review: this.mapToDTO(updatedReview) };
  }

  /**
   * One "helpful" vote per user (ReviewHelpfulVote, unique [reviewId, userId]). Voting again is
   * idempotent: 200 with the unchanged count.
   */
  async markHelpful(
    id: number,
    userId: number,
  ): Promise<{ helpfulCount: number; votedByMe: true }> {
    const review = await this.prisma.review.findUnique({
      where: { id },
      select: { hotelId: true },
    });
    if (!review) {
      throw new NotFoundException('Avaliação não encontrada');
    }
    const { helpfulCount, counted } = await this.prisma.$transaction(async (tx) => {
      const vote = await tx.reviewHelpfulVote.createMany({
        data: [{ reviewId: id, userId }],
        skipDuplicates: true,
      });
      const row =
        vote.count === 0
          ? await tx.review.findUniqueOrThrow({ where: { id }, select: { helpfulCount: true } })
          : await tx.review.update({
              where: { id },
              data: { helpfulCount: { increment: 1 } },
              select: { helpfulCount: true },
            });
      return { helpfulCount: row.helpfulCount, counted: vote.count > 0 };
    });
    if (counted) this.cache.delPattern(`reviews:hotel:${review.hotelId}:`);
    return { helpfulCount, votedByMe: true };
  }

  async deleteReview(id: number, userId: number): Promise<void> {
    const review = await this.prisma.review.findUnique({
      where: { id },
      select: { hotelId: true, userId: true },
    });

    if (!review) {
      throw new NotFoundException('Avaliação não encontrada');
    }

    if (review.userId !== userId) {
      throw new ForbiddenException('Você não tem permissão para excluir esta avaliação');
    }

    await this.prisma.review.delete({ where: { id } });

    // Invalidate caches
    this.cache.del(`rating:hotel:${review.hotelId}`);
    this.cache.delPattern(`reviews:hotel:${review.hotelId}:`);

    // Update hotel rating automatically
    await this.updateHotelRating(review.hotelId);

    this.logger.debug(`Deleted review ${id}`);
  }

  private async updateHotelRating(hotelId: number): Promise<void> {
    const aggregations = await this.prisma.review.aggregate({
      where: { hotelId },
      _avg: { rating: true },
      _count: true,
    });

    const averageRating = aggregations._avg.rating
      ? Number(aggregations._avg.rating.toFixed(1))
      : 0;
    const reviewCount = aggregations._count;

    await this.prisma.hotel.update({
      where: { id: hotelId },
      data: {
        rating: averageRating,
        reviewCount: reviewCount,
      },
    });

    this.logger.debug(
      `Updated hotel ${hotelId} rating to ${averageRating} (${reviewCount} reviews)`,
    );
  }

  private buildOrderBy(sortBy: SortByEnum): Prisma.ReviewOrderByWithRelationInput {
    const orderMap: Record<string, Prisma.ReviewOrderByWithRelationInput> = {
      [SortByEnum.DATE_ASC]: { createdAt: 'asc' },
      [SortByEnum.DATE_DESC]: { createdAt: 'desc' },
      [SortByEnum.RATING_ASC]: { rating: 'asc' },
      [SortByEnum.RATING_DESC]: { rating: 'desc' },
    };
    return orderMap[sortBy] || { createdAt: 'desc' };
  }

  private mapToDTOs(reviews: ReviewWithUser[]): ReviewDto[] {
    return reviews.map((r) => this.mapToDTO(r));
  }

  private mapToDTO(review: ReviewWithUser): ReviewDto {
    return {
      id: review.id,
      rating: review.rating,
      comment: review.comment,
      createdAt: review.createdAt.toISOString(),
      updatedAt: review.updatedAt.toISOString(),
      hotelId: review.hotelId,
      helpfulCount: review.helpfulCount ?? 0,
      user: {
        id: review.user.id,
        name: review.user.name,
        avatar: review.user.avatar || undefined,
      },
    };
  }
}
