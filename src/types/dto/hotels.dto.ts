/**
 * Data Transfer Objects (DTOs) for Hotel API responses
 * These types represent the raw data structure from the API
 */

export interface RoomDTO {
  id: string;
  type: string;
  price: number;
  capacity: number;
  available?: boolean;
  remainingRooms?: number;
}

export interface PensaoDetailsDTO {
  hourlyPrices: { duration: number; price: number }[];
  privacyFeatures: string[];
  roomTheme?: string;
  pensaoAmenities: string[];
  availability: string;
}

export interface HotelDTO {
  id: number;
  name: string;
  location: string;
  latitude?: number;
  longitude?: number;
  rating: number;
  reviews: number;
  price: number;
  minPrice: number;
  maxPrice: number;
  distance: string;
  image: string;
  description: string;
  amenities: string[];
  images: string[];
  rooms: RoomDTO[];
  category: string;
  pensaoDetails?: PensaoDetailsDTO;
}

export interface DestinationDTO {
  name: string;
  hotelCount: number;
  image: string;
}

// API Response types
export interface HotelsListResponseDTO {
  hotels: HotelDTO[];
  meta?: {
    total: number;
    page: number;
    perPage: number; // Backend uses 'limit', but we normalize to 'perPage' here
    totalPages: number;
  };
}

export interface HotelDetailResponseDTO {
  hotel: HotelDTO;
}

export interface FeaturedHotelsResponseDTO {
  hotels: HotelDTO[];
}

export interface PopularHotelsResponseDTO {
  hotels: HotelDTO[];
}

export interface DestinationsResponseDTO {
  destinations: DestinationDTO[];
}

/** GET /hotels/:hotelId/rooms/availability */
export interface RoomAvailabilityDTO {
  id: number;
  type: string;
  price: number;
  capacity: number;
  quantity: number;
  remaining: number;
  available: boolean;
}

export interface RoomAvailabilityResponseDTO {
  available: boolean;
  rooms: RoomAvailabilityDTO[];
}

// API Request types
export interface HotelsSearchParamsDTO {
  location?: string;
  latitude?: number;
  longitude?: number;
  radius?: number;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  amenities?: string[];
  categories?: string[];
  sortBy?: 'price-asc' | 'price-desc' | 'rating' | 'distance';
  page?: number;
  limit?: number; // Changed from perPage to match backend API
}

export interface RoomAvailabilityParamsDTO {
  hotelId: number;
  checkIn: string;
  checkOut: string;
  guests?: number;
}
