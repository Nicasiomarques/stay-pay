import { Injectable, NotFoundException, ConflictException, Logger } from '@nestjs/common';
import { Prisma } from '@generated/prisma/client';
import { PrismaService } from '@config/prisma/prisma.service';
import { CacheService } from '@config/cache/cache.service';
import { CreateFavoriteDto } from './dto/create-favorite.dto';
import { ListFavoritesDto } from './dto/list-favorites.dto';
import {
  FavoritesListResponseDto,
  FavoriteResponseDto,
  FavoriteCheckResponseDto,
} from './dto/favorite-response.dto';

type FavoriteWithHotel = Prisma.FavoriteGetPayload<{
  include: {
    hotel: {
      include: { category: true; amenities: { include: { amenity: true } }; rooms: true };
    };
  };
}>;

type FavoriteDto = FavoritesListResponseDto['favorites'][number];

@Injectable()
export class FavoritesService {
  private readonly logger = new Logger(FavoritesService.name);
  private readonly CACHE_TTL_FAVORITES = 30; // 30 seconds as per PRD

  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  async addFavorite(
    createFavoriteDto: CreateFavoriteDto,
    userId: number,
  ): Promise<FavoriteResponseDto> {
    const { hotelId } = createFavoriteDto;

    // Check if hotel exists
    const hotelExists = await this.prisma.hotel.findUnique({
      where: { id: hotelId },
      select: { id: true },
    });

    if (!hotelExists) {
      throw new NotFoundException('Hotel não encontrado');
    }

    // Check if already favorited
    const existingFavorite = await this.prisma.favorite.findUnique({
      where: {
        userId_hotelId: {
          userId,
          hotelId,
        },
      },
    });

    if (existingFavorite) {
      throw new ConflictException('Este hotel já está nos seus favoritos');
    }

    const favorite = await this.prisma.favorite.create({
      data: {
        userId,
        hotelId,
      },
      include: {
        hotel: {
          include: {
            category: true,
            amenities: {
              include: {
                amenity: true,
              },
            },
            rooms: {
              take: 1,
              orderBy: { price: 'asc' },
            },
          },
        },
      },
    });

    // Invalidate user favorites cache
    this.cache.delPattern(`favorites:user:${userId}:`);

    this.logger.log(`Favorite added: user ${userId} -> hotel ${hotelId}`);

    return { favorite: this.mapToDTO(favorite) };
  }

  async removeFavorite(hotelId: number, userId: number): Promise<void> {
    const favorite = await this.prisma.favorite.findUnique({
      where: {
        userId_hotelId: {
          userId,
          hotelId,
        },
      },
    });

    if (!favorite) {
      throw new NotFoundException('Hotel não encontrado nos favoritos');
    }

    await this.prisma.favorite.delete({
      where: { id: favorite.id },
    });

    // Invalidate user favorites cache
    this.cache.delPattern(`favorites:user:${userId}:`);

    this.logger.log(`Favorite removed: user ${userId} -> hotel ${hotelId}`);
  }

  async getFavorites(userId: number, query: ListFavoritesDto): Promise<FavoritesListResponseDto> {
    const cacheKey = `favorites:user:${userId}:${JSON.stringify(query)}`;
    const cached = this.cache.get<FavoritesListResponseDto>(cacheKey);

    if (cached) {
      this.logger.debug(`Cache hit for favorites:user:${userId}`);
      return cached;
    }

    const { page = 1, limit = 10 } = query;
    const skip = (page - 1) * limit;

    const [favorites, total] = await Promise.all([
      this.prisma.favorite.findMany({
        where: { userId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          hotel: {
            include: {
              category: true,
              amenities: {
                include: {
                  amenity: true,
                },
              },
              rooms: {
                take: 1,
                orderBy: { price: 'asc' },
              },
            },
          },
        },
      }),
      this.prisma.favorite.count({ where: { userId } }),
    ]);

    const response: FavoritesListResponseDto = {
      favorites: this.mapToDTOs(favorites),
      meta: {
        total,
        page,
        perPage: limit,
        totalPages: Math.ceil(total / limit),
      },
    };

    this.cache.set(cacheKey, response, this.CACHE_TTL_FAVORITES);

    return response;
  }

  async checkFavorite(hotelId: number, userId: number): Promise<FavoriteCheckResponseDto> {
    // Check if hotel exists
    const hotelExists = await this.prisma.hotel.findUnique({
      where: { id: hotelId },
      select: { id: true },
    });

    if (!hotelExists) {
      throw new NotFoundException('Hotel não encontrado');
    }

    const favorite = await this.prisma.favorite.findUnique({
      where: {
        userId_hotelId: {
          userId,
          hotelId,
        },
      },
    });

    return {
      hotelId,
      isFavorited: !!favorite,
    };
  }

  private mapToDTOs(favorites: FavoriteWithHotel[]): FavoriteDto[] {
    return favorites.map((f) => this.mapToDTO(f));
  }

  private mapToDTO(favorite: FavoriteWithHotel): FavoriteDto {
    const { category, amenities, rooms } = favorite.hotel;

    // Calculate minimum price from rooms
    const price = rooms.length > 0 ? Number(rooms[0].price) : Number(favorite.hotel.basePrice);

    return {
      id: favorite.id,
      createdAt: favorite.createdAt.toISOString(),
      hotel: {
        id: favorite.hotel.id,
        name: favorite.hotel.name,
        location: favorite.hotel.location,
        rating: Number(favorite.hotel.rating),
        reviewCount: favorite.hotel.reviewCount,
        price,
        distance: favorite.hotel.distance || '',
        image: favorite.hotel.imageUrl,
        description: favorite.hotel.description || '',
        amenities: amenities.map((a) => a.amenity.name),
        category: category.name.toLowerCase(),
      },
    };
  }
}
