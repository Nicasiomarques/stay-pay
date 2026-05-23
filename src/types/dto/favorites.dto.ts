/**
 * Data Transfer Objects (DTOs) for Favorites API responses
 * These types represent the raw data structure from the API
 */

import { HotelDTO } from './hotels.dto';

export interface FavoriteHotelDTO {
  id: number;
  name: string;
  location: string;
  rating: number;
  reviewCount: number;
  price: number;
  distance: string;
  image: string;
  description: string;
  amenities: string[];
  category: string;
}

export interface FavoriteDTO {
  id: number;
  createdAt: string;
  hotel: FavoriteHotelDTO;
}

// API Response types
export interface UserFavoritesResponseDTO {
  favorites: FavoriteDTO[];
  meta: {
    total: number;
    page: number;
    perPage: number;
    totalPages: number;
  };
}

export interface AddFavoriteResponseDTO {
  favorite: FavoriteDTO;
}

export interface RemoveFavoriteResponseDTO {
  message: string;
}
