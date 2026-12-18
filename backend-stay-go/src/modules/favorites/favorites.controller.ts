import {
  Controller,
  Get,
  Post,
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
import { FavoritesService } from './favorites.service';
import { CreateFavoriteDto } from './dto/create-favorite.dto';
import { ListFavoritesDto } from './dto/list-favorites.dto';
import {
  FavoritesListResponseDto,
  FavoriteResponseDto,
  FavoriteCheckResponseDto,
} from './dto/favorite-response.dto';
import { JwtAuthGuard } from '@config/jwt/jwt-auth.guard';
import { CurrentUser, CurrentUserData } from '@common/decorators/current-user.decorator';

@ApiTags('Favorites')
@Controller({
  version: '1',
  path: 'favorites',
})
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Post()
  @ApiOperation({ summary: 'Add a hotel to favorites' })
  @ApiResponse({
    status: 201,
    description: 'Favorite created successfully',
    type: FavoriteResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Erro de validação' })
  @ApiResponse({ status: 401, description: 'Não autenticado' })
  @ApiResponse({ status: 404, description: 'Hotel não encontrado' })
  @ApiResponse({ status: 409, description: 'Hotel já está nos favoritos' })
  async create(
    @Body() createFavoriteDto: CreateFavoriteDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<FavoriteResponseDto> {
    return this.favoritesService.addFavorite(createFavoriteDto, user.id);
  }

  @Delete(':hotelId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove a hotel from favorites' })
  @ApiResponse({ status: 204, description: 'Favorite removed successfully' })
  @ApiResponse({ status: 401, description: 'Não autenticado' })
  @ApiResponse({ status: 404, description: 'Hotel não encontrado nos favoritos' })
  @ApiParam({ name: 'hotelId', description: 'Hotel ID', type: Number })
  async remove(
    @Param('hotelId', ParseIntPipe) hotelId: number,
    @CurrentUser() user: CurrentUserData,
  ): Promise<void> {
    return this.favoritesService.removeFavorite(hotelId, user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get user favorites list' })
  @ApiResponse({
    status: 200,
    description: 'Favorites retrieved successfully',
    type: FavoritesListResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Não autenticado' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async findAll(
    @Query() query: ListFavoritesDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<FavoritesListResponseDto> {
    return this.favoritesService.getFavorites(user.id, query);
  }

  @Get('check/:hotelId')
  @ApiOperation({ summary: 'Check if hotel is favorited' })
  @ApiResponse({
    status: 200,
    description: 'Check completed successfully',
    type: FavoriteCheckResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Não autenticado' })
  @ApiResponse({ status: 404, description: 'Hotel não encontrado' })
  @ApiParam({ name: 'hotelId', description: 'Hotel ID', type: Number })
  async check(
    @Param('hotelId', ParseIntPipe) hotelId: number,
    @CurrentUser() user: CurrentUserData,
  ): Promise<FavoriteCheckResponseDto> {
    return this.favoritesService.checkFavorite(hotelId, user.id);
  }
}
