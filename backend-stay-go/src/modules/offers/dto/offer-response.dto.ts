import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class HotelSummaryDto {
  @ApiProperty({ description: 'Hotel ID' })
  id: number;

  @ApiProperty({ description: 'Hotel name' })
  name: string;

  @ApiProperty({ description: 'Hotel location' })
  location: string;

  @ApiProperty({ description: 'Hotel image URL' })
  image: string;
}

class SpecialOfferDto {
  @ApiProperty({ description: 'Offer ID (same as hotel ID)' })
  id: number;

  @ApiProperty({ description: 'Bundle title (e.g., Pacote Wellness)' })
  title: string | null;

  @ApiPropertyOptional({ description: 'Bundle description' })
  description?: string;

  @ApiProperty({ description: 'Discount percentage (e.g., 20 for 20%)' })
  discountPercentage: number;

  @ApiProperty({ description: 'Original price (room + services)' })
  originalPrice: number;

  @ApiProperty({ description: 'Discounted price' })
  discountedPrice: number;

  @ApiProperty({ description: 'Hotel ID' })
  hotelId: number;

  @ApiProperty({ description: 'Hotel details', type: HotelSummaryDto })
  hotel: HotelSummaryDto;

  @ApiProperty({ description: 'List of included services', type: [String] })
  services: string[];

  @ApiPropertyOptional({ description: 'Individual service prices', type: [Number] })
  servicePrices?: number[];
}

export class OffersListResponseDto {
  @ApiProperty({ description: 'List of special offers (bundle hotels)', type: [SpecialOfferDto] })
  offers: SpecialOfferDto[];

  @ApiProperty({ description: 'Pagination metadata' })
  meta: {
    total: number;
    page: number;
    perPage: number;
    totalPages: number;
  };
}

export class OfferResponseDto {
  @ApiProperty({ description: 'Special offer details (bundle hotel)', type: SpecialOfferDto })
  offer: SpecialOfferDto;
}
