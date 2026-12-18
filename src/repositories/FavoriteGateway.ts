import { IHttpClient } from '@/lib/httpClient';
import * as DTOs from '@/types/dto';
import {
  mapFavoritesResponseToFavoritesWithHotels,
  FavoriteWithHotel,
} from '@/mappers';

export const createFavoriteGateway = (httpClient: IHttpClient) => {
  const getUserFavorites = async (): Promise<FavoriteWithHotel[]> => {
    const response = await httpClient.get<DTOs.UserFavoritesResponseDTO>('/favorites');
    // Handle empty or undefined favorites
    if (!response.data.favorites || response.data.favorites.length === 0) {
      return [];
    }
    return mapFavoritesResponseToFavoritesWithHotels(response.data.favorites);
  };

  const addFavorite = async (hotelId: number): Promise<{ success: boolean }> => {
    await httpClient.post<DTOs.AddFavoriteResponseDTO>(
      '/favorites',
      { hotelId }
    );
    return { success: true };
  };

  const removeFavorite = async (hotelId: number): Promise<{ success: boolean }> => {
    await httpClient.delete<{ message: string }>(
      `/favorites/${hotelId}`
    );
    return { success: true };
  };

  const toggleFavorite = async (hotelId: number, isFavorite: boolean): Promise<{ success: boolean }> => {
    if (isFavorite) {
      return removeFavorite(hotelId);
    } else {
      return addFavorite(hotelId);
    }
  };

  const checkFavorite = async (hotelId: number): Promise<{ hotelId: number; isFavorited: boolean }> => {
    const response = await httpClient.get<{ hotelId: number; isFavorited: boolean }>(
      `/favorites/check/${hotelId}`
    );
    return response.data;
  };

  return {
    getUserFavorites,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    checkFavorite,
  };
};

export type FavoriteGateway = ReturnType<typeof createFavoriteGateway>;
