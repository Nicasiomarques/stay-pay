/**
 * Hotel Mapper
 * Transforms API DTOs to domain models used in components
 */

import { Hotel, Room, PensaoDetails } from '@/types';
import { HotelDTO, RoomDTO, DestinationDTO, PensaoDetailsDTO } from '@/types/dto';

/**
 * Maps a RoomDTO from API to domain Room model
 */
export const mapRoomDTOToRoom = (roomDTO: RoomDTO): Room => {
  return {
    id: roomDTO.id,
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
