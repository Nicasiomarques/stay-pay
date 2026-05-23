import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class HotelSummaryDto {
  @ApiProperty({ description: 'Hotel ID' })
  id: number;

  @ApiProperty({ description: 'Hotel name' })
  name: string;

  @ApiProperty({ description: 'Hotel location' })
  location: string;

  @ApiProperty({ description: 'Hotel rating' })
  rating: number;

  @ApiProperty({ description: 'Number of reviews' })
  reviewCount: number;

  @ApiProperty({ description: 'Hotel price (AOA)' })
  price: number;

  @ApiProperty({ description: 'Distance from center' })
  distance: string;

  @ApiProperty({ description: 'Hotel image URL' })
  image: string;

  @ApiProperty({ description: 'Hotel description' })
  description: string;

  @ApiProperty({ description: 'Hotel amenities', type: [String] })
  amenities: string[];

  @ApiProperty({ description: 'Hotel category' })
  category: string;
}

class FavoriteDto {
  @ApiProperty({ description: 'Favorite ID' })
  id: number;

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt: string;

  @ApiProperty({ description: 'Favorited hotel', type: HotelSummaryDto })
  hotel: HotelSummaryDto;
}

export class FavoritesListResponseDto {
  @ApiProperty({ description: 'List of favorites', type: [FavoriteDto] })
  favorites: FavoriteDto[];

  @ApiProperty({ description: 'Pagination metadata' })
  meta: {
    total: number;
    page: number;
    perPage: number;
    totalPages: number;
  };
}

export class FavoriteResponseDto {
  @ApiProperty({ description: 'Created favorite', type: FavoriteDto })
  favorite: FavoriteDto;
}

export class FavoriteCheckResponseDto {
  @ApiProperty({ description: 'Hotel ID' })
  hotelId: number;

  @ApiProperty({ description: 'Is favorited status' })
  isFavorited: boolean;
}