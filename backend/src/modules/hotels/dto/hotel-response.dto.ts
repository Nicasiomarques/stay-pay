import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export interface RoomDTO {
  id: string;
  type: string;
  price: number;
  capacity: number;
}

export interface PensaoDetailsDTO {
  hourlyPrices: { duration: number; price: number }[];
  privacyFeatures: string[];
  roomTheme?: string;
  pensaoAmenities: string[];
  availability: string;
}

export interface BundleOfferDTO {
  title: string;
  services: string[];
  originalPrice: number;    // Calculated: room price + services
  discountedPrice: number; // Calculated: original - discount
  discountPercent: number; // User defined (10-50%)
}

export interface HotelDTO {
  id: number;
  name: string;
  location: string;
  rating: number;
  reviews: number;
  price: number;
  distance?: string;
  image: string;
  description?: string;
  amenities: string[];
  images: string[];
  rooms: RoomDTO[];
  category: string;
  pensaoDetails?: PensaoDetailsDTO;
  bundle?: BundleOfferDTO;
}

export interface MetaResponse {
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
}

export class HotelResponseDto {
  @ApiProperty({ description: 'List of hotels' })
  hotels: HotelDTO[];

  @ApiProperty({ description: 'Pagination metadata' })
  meta: MetaResponse;
}

export class HotelDetailResponseDto {
  @ApiProperty({ description: 'Hotel details' })
  hotel: HotelDTO;
}
