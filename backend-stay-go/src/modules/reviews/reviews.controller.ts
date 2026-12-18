import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { ListReviewsDto, SortByEnum } from './dto/list-reviews.dto';
import {
  ReviewsListResponseDto,
  ReviewResponseDto,
  RatingAverageDto,
  ReviewDetailResponseDto,
} from './dto/review-response.dto';
import { JwtAuthGuard } from '@config/jwt/jwt-auth.guard';
import { CurrentUser, CurrentUserData } from '@common/decorators/current-user.decorator';

@ApiTags('Reviews')
@Controller({
  version: '1',
})
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get('hotels/:hotelId/reviews')
  @ApiOperation({ summary: 'List all reviews for a hotel' })
  @ApiResponse({
    status: 200,
    description: 'Reviews retrieved successfully',
    type: ReviewsListResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Hotel não encontrado' })
  @ApiParam({ name: 'hotelId', description: 'Hotel ID', type: Number })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({
    name: 'sortBy',
    required: false,
    enum: SortByEnum,
  })
  async findAll(
    @Param('hotelId', ParseIntPipe) hotelId: number,
    @Query() query: ListReviewsDto,
  ): Promise<ReviewsListResponseDto> {
    return this.reviewsService.getReviewsByHotel(hotelId, query);
  }

  @Get('hotels/:hotelId/reviews/average')
  @ApiOperation({ summary: 'Get average rating for a hotel' })
  @ApiResponse({
    status: 200,
    description: 'Rating retrieved successfully',
    type: RatingAverageDto,
  })
  @ApiResponse({ status: 404, description: 'Hotel não encontrado' })
  @ApiParam({ name: 'hotelId', description: 'Hotel ID', type: Number })
  async getAverageRating(
    @Param('hotelId', ParseIntPipe) hotelId: number,
  ): Promise<RatingAverageDto> {
    return this.reviewsService.getAverageRating(hotelId);
  }

  @Post('hotels/:hotelId/reviews')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new review for a hotel' })
  @ApiResponse({
    status: 201,
    description: 'Review created successfully',
    type: ReviewResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Erro de validação' })
  @ApiResponse({ status: 401, description: 'Não autenticado' })
  @ApiResponse({ status: 404, description: 'Hotel não encontrado' })
  @ApiResponse({ status: 409, description: 'Já existe avaliação para este hotel' })
  @ApiParam({ name: 'hotelId', description: 'Hotel ID', type: Number })
  async create(
    @Param('hotelId', ParseIntPipe) hotelId: number,
    @Body() createReviewDto: CreateReviewDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<ReviewResponseDto> {
    return this.reviewsService.createReview(
      hotelId,
      createReviewDto,
      user.id,
      createReviewDto.bookingId,
    );
  }

  @Get('reviews/:id')
  @ApiOperation({ summary: 'Get review details by ID' })
  @ApiResponse({
    status: 200,
    description: 'Review retrieved successfully',
    type: ReviewDetailResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Avaliação não encontrada' })
  @ApiParam({ name: 'id', description: 'Review ID', type: Number })
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<ReviewDetailResponseDto> {
    return this.reviewsService.getReviewById(id);
  }

  @Post('reviews/:id/helpful')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Mark a review as helpful (one vote per user; repeating is a no-op)' })
  @ApiResponse({ status: 200, description: '{ helpfulCount, votedByMe: true }' })
  @ApiResponse({ status: 401, description: 'Não autenticado' })
  @ApiResponse({ status: 404, description: 'Avaliação não encontrada' })
  @ApiParam({ name: 'id', description: 'Review ID', type: Number })
  async markHelpful(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: CurrentUserData,
  ): Promise<{ helpfulCount: number; votedByMe: true }> {
    return this.reviewsService.markHelpful(id, user.id);
  }

  @Put('reviews/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update an existing review' })
  @ApiResponse({
    status: 200,
    description: 'Review updated successfully',
    type: ReviewResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Erro de validação' })
  @ApiResponse({ status: 401, description: 'Não autenticado' })
  @ApiResponse({ status: 403, description: 'Não autorizado para editar esta avaliação' })
  @ApiResponse({ status: 404, description: 'Avaliação não encontrada' })
  @ApiParam({ name: 'id', description: 'Review ID', type: Number })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateReviewDto: UpdateReviewDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<ReviewResponseDto> {
    return this.reviewsService.updateReview(id, updateReviewDto, user.id);
  }

  @Delete('reviews/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a review' })
  @ApiResponse({ status: 204, description: 'Review deleted successfully' })
  @ApiResponse({ status: 401, description: 'Não autenticado' })
  @ApiResponse({ status: 403, description: 'Não autorizado para excluir esta avaliação' })
  @ApiResponse({ status: 404, description: 'Avaliação não encontrada' })
  @ApiParam({ name: 'id', description: 'Review ID', type: Number })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: CurrentUserData,
  ): Promise<void> {
    return this.reviewsService.deleteReview(id, user.id);
  }
}
