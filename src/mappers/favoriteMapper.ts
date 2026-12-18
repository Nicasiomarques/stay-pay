/**
 * Favorite Mapper
 * Transforms API DTOs to domain models used in components
 */

import { Hotel } from '@/types';
import { FavoriteHotelDTO, FavoriteDTO } from '@/types/dto';

/**
 * Favorite with hotel details
 */
export interface FavoriteWithHotel {
  id: number;
  createdAt: string;
  hotelId: number;
  hotel: Hotel;
}

/**
 * Maps FavoriteHotelDTO to Hotel
 */
const mapFavoriteHotelDTOToHotel = (hotelDto: FavoriteHotelDTO): Hotel => {
  return {
    id: hotelDto.id,
    name: hotelDto.name,
    location: hotelDto.location,
    rating: hotelDto.rating,
    reviews: hotelDto.reviewCount,
    price: hotelDto.price,
    minPrice: hotelDto.price,
    maxPrice: hotelDto.price,
    distance: hotelDto.distance,
    image: hotelDto.image,
    description: hotelDto.description,
    amenities: hotelDto.amenities ?? [],
    images: hotelDto.image ? [hotelDto.image] : [],
    rooms: [],
    category: hotelDto.category,
  };
};

/**
 * Maps API favorite response to FavoriteWithHotel
 */
export const mapFavoriteResponseToFavoriteWithHotel = (
  favorite: FavoriteDTO
): FavoriteWithHotel => {
  return {
    id: favorite.id,
    hotelId: favorite.hotel.id,
    createdAt: favorite.createdAt,
    hotel: mapFavoriteHotelDTOToHotel(favorite.hotel),
  };
};

/**
 * Maps an array of favorites
 */
export const mapFavoritesResponseToFavoritesWithHotels = (
  favorites: FavoriteDTO[] | undefined
): FavoriteWithHotel[] => {
  if (!favorites || !Array.isArray(favorites)) {
    return [];
  }
  return favorites.map(mapFavoriteResponseToFavoriteWithHotel);
};
