import { IHttpClient } from '@/lib/httpClient';
import * as DTOs from '@/types/dto';
import {
  mapHotelDTOsToHotels,
  mapHotelDTOToHotel,
  mapHotelsToDestinations,
  mapRoomAvailabilityDTO,
  Destination,
  RoomAvailability,
} from '@/mappers';
import { Hotel } from '@/types';

export const createHotelGateway = (httpClient: IHttpClient) => {
  const getHotels = async (params?: DTOs.HotelsSearchParamsDTO): Promise<{
    hotels: Hotel[];
    meta?: {
      total: number;
      page: number;
      perPage: number;
      totalPages: number;
    };
  }> => {
    const response = await httpClient.get<DTOs.HotelsListResponseDTO>('/hotels', {
      params: params ? { ...params } : undefined,
    });

    return {
      hotels: mapHotelDTOsToHotels(response.data.hotels),
      meta: response.data.meta,
    };
  };

  const getHotelById = async (id: number): Promise<Hotel> => {
    const response = await httpClient.get<DTOs.HotelDetailResponseDTO>(`/hotels/${id}`);
    return mapHotelDTOToHotel(response.data.hotel);
  };

  const getFeaturedHotels = async (): Promise<Hotel[]> => {
    // Backend doesn't have /hotels/featured endpoint yet
    // Use the main hotels endpoint with limit for now
    // TODO: Implement featured endpoint in backend or use a filter
    const response = await httpClient.get<DTOs.HotelsListResponseDTO>('/hotels', {
      params: { limit: 10, sortBy: 'rating' },
    });
    return mapHotelDTOsToHotels(response.data.hotels);
  };

  const getPopularHotels = async (): Promise<Hotel[]> => {
    // Backend doesn't have /hotels/popular endpoint yet
    // Use the main hotels endpoint with limit for now
    // TODO: Implement popular endpoint in backend or use a filter
    const response = await httpClient.get<DTOs.HotelsListResponseDTO>('/hotels', {
      params: { limit: 10, sortBy: 'rating' },
    });
    return mapHotelDTOsToHotels(response.data.hotels);
  };

  /**
   * Destinations derived from real hotels (there is no /destinations endpoint):
   * top cities by number of hotels.
   */
  const getDestinations = async (): Promise<Destination[]> => {
    const response = await httpClient.get<DTOs.HotelsListResponseDTO>('/hotels', {
      params: { limit: 50, sortBy: 'rating' },
    });
    return mapHotelsToDestinations(mapHotelDTOsToHotels(response.data.hotels));
  };

  const checkRoomAvailability = async (
    params: DTOs.RoomAvailabilityParamsDTO
  ): Promise<RoomAvailability> => {
    const response = await httpClient.get<DTOs.RoomAvailabilityResponseDTO>(
      `/hotels/${params.hotelId}/rooms/availability`,
      {
        params: {
          checkIn: params.checkIn,
          checkOut: params.checkOut,
          guests: params.guests,
        },
      }
    );
    return mapRoomAvailabilityDTO(response.data);
  };

  const getNearbyHotels = async (
    latitude: number,
    longitude: number,
    radius?: number,
  ): Promise<Hotel[]> => {
    const response = await httpClient.get<DTOs.HotelsListResponseDTO>('/hotels/nearby', {
      params: { latitude, longitude, radius: radius ?? 10 },
    });
    return mapHotelDTOsToHotels(response.data.hotels);
  };

  const searchHotels = async (
    location: string,
    otherParams?: Omit<DTOs.HotelsSearchParamsDTO, 'location'>
  ): Promise<Hotel[]> => {
    const queryParams = { location, ...otherParams };

    const response = await httpClient.get<DTOs.HotelsListResponseDTO>('/hotels', {
      params: queryParams,
    });

    return mapHotelDTOsToHotels(response.data.hotels);
  };

  return {
    getHotels,
    getHotelById,
    getFeaturedHotels,
    getPopularHotels,
    getDestinations,
    checkRoomAvailability,
    searchHotels,
    getNearbyHotels,
  };
};

export type HotelGateway = ReturnType<typeof createHotelGateway>;
