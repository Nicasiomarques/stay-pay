import {
  IsString,
  IsNumber,
  IsOptional,
  Min,
  Max,
  IsArray,
  IsEnum,
  IsInt,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export enum SortByEnum {
  PRICE_ASC = 'price-asc',
  PRICE_DESC = 'price-desc',
  RATING = 'rating',
  DISTANCE = 'distance',
}

export class ListHotelsDto {
  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ description: 'Search by city or hotel name' })
  location?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @ApiPropertyOptional({ description: 'Minimum price (AOA)', minimum: 0 })
  minPrice?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @ApiPropertyOptional({ description: 'Maximum price (AOA)', minimum: 0 })
  maxPrice?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(5)
  @ApiPropertyOptional({ description: 'Minimum rating (0-5)', minimum: 0, maximum: 5 })
  minRating?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @IsInt()
  @Min(1)
  @ApiPropertyOptional({ description: 'Minimum guest capacity', minimum: 1 })
  guests?: number;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? [value] : value))
  @IsArray()
  @IsString({ each: true })
  @ApiPropertyOptional({ description: 'Filter by amenities', type: [String] })
  amenities?: string[];

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? [value] : value))
  @IsArray()
  @IsString({ each: true })
  @ApiPropertyOptional({ description: 'Filter by categories', type: [String] })
  categories?: string[];

  @IsOptional()
  @IsEnum(SortByEnum)
  @ApiPropertyOptional({ description: 'Sort order', enum: SortByEnum })
  sortBy?: SortByEnum;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @IsInt()
  @Min(1)
  @ApiPropertyOptional({ description: 'Page number', minimum: 1, default: 1 })
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @IsInt()
  @Min(1)
  @Max(50)
  @ApiPropertyOptional({ description: 'Items per page', minimum: 1, maximum: 50, default: 10 })
  limit?: number = 10;
}
