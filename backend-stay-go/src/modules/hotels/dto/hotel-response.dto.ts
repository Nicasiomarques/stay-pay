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
  id?: number;
  title: string;
  description?: string;
  services: string[];
  originalPrice: number;    // Calculated: room price + services
  discountedPrice: number; // Calculated: original - discount
  discountPercent: number; // User defined (10-50%)
}

export interface ProductServiceDTO {
  id: number;
  name: string;
  icon: string;
  imageUrl?: string;
}

export interface OfferDTO {
  id: number;
  title: string;
  description?: string;
  originalPrice: number;
  discountValue: number;
  discountType: 'PERCENTAGE' | 'FIXED';
  discountPercent: number;
  finalPrice: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  services: { name: string; price: number }[];
}

export interface HotelDTO {
  id: number;
  name: string;
  location: string;
  latitude?: number;
  longitude?: number;
  rating: number;
  averageRating: number | null;
  reviews: number;
  price: number;
  minPrice: number;
  maxPrice: number;
  distance?: string;
  image: string;
  description?: string;
  amenities: string[];
  images: string[];
  rooms: RoomDTO[];
  categories: string[];  // Múltiplas categorias
  category: string;  // Categoria principal (para compatibilidade)
  pensaoDetails?: PensaoDetailsDTO;
  bundle?: BundleOfferDTO;
  productServices?: ProductServiceDTO[];
  offers?: OfferDTO[];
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
