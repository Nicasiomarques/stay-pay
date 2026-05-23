import { IHttpClient } from '@/lib/httpClient';
import * as DTOs from '@/types/dto';
import {
  mapHotelDTOsToHotels,
  mapHotelDTOToHotel,
  mapDestinationDTOsToDestinations,
  Destination,
} from '@/mappers';
import { Hotel, Room } from '@/types';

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
    // Map params to backend format (backend uses 'limit' not 'perPage')
    const queryParams = params ? { ...params } : undefined;
    if (queryParams?.perPage) {
      queryParams.limit = queryParams.perPage;
      delete (queryParams as any).perPage;
    }

    const response = await httpClient.get<DTOs.HotelsListResponseDTO>('/hotels', {
      params: queryParams,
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

  const getDestinations = async (): Promise<Destination[]> => {
    // Backend doesn't have /destinations endpoint yet
    // Return hardcoded destinations for now
    // TODO: Implement destinations endpoint in backend
    const hardcodedDestinations: DTOs.DestinationDTO[] = [
      { name: 'Luanda', hotelCount: 8, image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800' },
      { name: 'Benguela', hotelCount: 3, image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800' },
      { name: 'Huambo', hotelCount: 2, image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800' },
      { name: 'Namibe', hotelCount: 2, image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800' },
    ];
    return mapDestinationDTOsToDestinations(hardcodedDestinations);
  };

  const checkRoomAvailability = async (params: DTOs.RoomAvailabilityParamsDTO): Promise<{
    available: boolean;
    rooms: Room[];
  }> => {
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

    return {
      available: response.data.available,
      rooms: response.data.rooms.map((room: DTOs.RoomDTO) => ({
        id: room.id,
        type: room.type,
        price: room.price,
        capacity: room.capacity,
      })),
    };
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
    // Map params to backend format (backend uses 'limit' not 'perPage')
    const queryParams: any = { location, ...otherParams };
    if (queryParams?.perPage) {
      queryParams.limit = queryParams.perPage;
      delete queryParams.perPage;
    }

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
