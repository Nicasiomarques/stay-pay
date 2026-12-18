/**
 * Hotel Mapper
 * Transforms API DTOs to domain models used in components
 */

import { Hotel, Room, PensaoDetails } from '@/types';
import {
  HotelDTO,
  RoomDTO,
  DestinationDTO,
  PensaoDetailsDTO,
  RoomAvailabilityResponseDTO,
} from '@/types/dto';

/**
 * Hotel endpoints return composite room ids ("<hotelId>-<roomId>"); bookings and availability use
 * the plain database id. Normalise to the plain id so `Number(room.id)` is the roomId to book.
 */
export const toRoomId = (id: string | number): string => {
  const raw = String(id);
  const last = raw.includes('-') ? raw.slice(raw.lastIndexOf('-') + 1) : raw;
  return last;
};

/**
 * Maps a RoomDTO from API to domain Room model
 */
export const mapRoomDTOToRoom = (roomDTO: RoomDTO): Room => {
  return {
    id: toRoomId(roomDTO.id),
    type: roomDTO.type,
    price: roomDTO.price,
    capacity: roomDTO.capacity,
  };
};

/**
 * Maps PensaoDetailsDTO to domain PensaoDetails
 */
const mapPensaoDetailsDTOToPensaoDetails = (
  dto: PensaoDetailsDTO | undefined
): PensaoDetails | undefined => {
  if (!dto) return undefined;
  return {
    hourlyPrices: dto.hourlyPrices,
    privacyFeatures: dto.privacyFeatures,
    roomTheme: dto.roomTheme,
    pensaoAmenities: dto.pensaoAmenities,
    availability: dto.availability,
  };
};

/**
 * Maps a HotelDTO from API to domain Hotel model
 */
export const mapHotelDTOToHotel = (hotelDTO: HotelDTO): Hotel => {
  return {
    id: hotelDTO.id,
    name: hotelDTO.name,
    location: hotelDTO.location,
    latitude: hotelDTO.latitude,
    longitude: hotelDTO.longitude,
    rating: hotelDTO.rating,
    reviews: hotelDTO.reviews,
    price: hotelDTO.price,
    minPrice: hotelDTO.minPrice,
    maxPrice: hotelDTO.maxPrice,
    distance: hotelDTO.distance,
    image: hotelDTO.image,
    description: hotelDTO.description,
    amenities: hotelDTO.amenities,
    images: hotelDTO.images,
    rooms: hotelDTO.rooms.map(mapRoomDTOToRoom),
    category: hotelDTO.category,
    pensaoDetails: mapPensaoDetailsDTOToPensaoDetails(hotelDTO.pensaoDetails),
  };
};

/**
 * Maps an array of HotelDTOs to domain Hotel models
 */
export const mapHotelDTOsToHotels = (hotelDTOs: HotelDTO[]): Hotel[] => {
  return hotelDTOs.map(mapHotelDTOToHotel);
};

/**
 * Maps a DestinationDTO to a simpler structure for components
 */
export interface Destination {
  name: string;
  hotelCount: number;
  image: string;
}

export const mapDestinationDTOToDestination = (destinationDTO: DestinationDTO): Destination => {
  return {
    name: destinationDTO.name,
    hotelCount: destinationDTO.hotelCount,
    image: destinationDTO.image,
  };
};

/**
 * Maps an array of DestinationDTOs
 */
export const mapDestinationDTOsToDestinations = (
  destinationDTOs: DestinationDTO[]
): Destination[] => {
  return destinationDTOs.map(mapDestinationDTOToDestination);
};

/**
 * Room availability for a date range (GET /hotels/:hotelId/rooms/availability)
 */
export interface RoomAvailability {
  available: boolean;
  rooms: (Room & { quantity: number; remaining: number; available: boolean })[];
}

export const mapRoomAvailabilityDTO = (dto: RoomAvailabilityResponseDTO): RoomAvailability => ({
  available: dto.available,
  rooms: dto.rooms.map((room) => ({ ...room, id: String(room.id) })),
});

/**
 * Derives destinations from real hotels: groups by city (last part of the
 * location, e.g. "Talatona, Luanda" → "Luanda") and sorts by number of hotels.
 */
export const mapHotelsToDestinations = (hotels: Hotel[], limit = 8): Destination[] => {
  const groups = new Map<string, Hotel[]>();
  hotels.forEach((hotel) => {
    const city = hotel.location?.split(',').pop()?.trim();
    if (!city) return;
    groups.set(city, [...(groups.get(city) ?? []), hotel]);
  });
  return Array.from(groups.entries())
    .map(([name, cityHotels]) => {
      const best = [...cityHotels].sort((a, b) => b.rating - a.rating)[0];
      return { name, hotelCount: cityHotels.length, image: best?.image ?? '' };
    })
    .sort((a, b) => b.hotelCount - a.hotelCount || a.name.localeCompare(b.name))
    .slice(0, limit);
};
