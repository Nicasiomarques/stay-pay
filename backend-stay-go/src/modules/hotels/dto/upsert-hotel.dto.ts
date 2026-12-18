import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

const CATEGORY_IDS = [
  'hotel',
  'pensao',
  'luxury',
  'resort',
  'inn',
  'budget',
  'boutique',
  'business',
] as const;
const lower = ({ value }: { value: unknown }) =>
  Array.isArray(value) ? value.map((v) => (typeof v === 'string' ? v.toLowerCase() : v)) : value;

export class OfferServiceInputDto {
  @IsString()
  @MaxLength(120)
  name!: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;
}

/**
 * Offer as written by the dashboard. `discountValue` is the percentage (0-100) for PERCENTAGE
 * offers and an absolute AOA amount for FIXED offers. Computed fields (`finalPrice`, ids) are
 * not accepted: the server derives them.
 */
export class OfferInputDto {
  @IsString()
  @MinLength(2)
  @MaxLength(150)
  title!: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @IsNumber()
  @Min(0)
  originalPrice!: number;

  @IsOptional()
  @IsIn(['PERCENTAGE', 'FIXED'])
  discountType?: 'PERCENTAGE' | 'FIXED';

  @IsNumber()
  @Min(0)
  discountValue!: number;

  @IsDateString()
  startDate!: string;

  @IsDateString()
  endDate!: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => OfferServiceInputDto)
  services?: OfferServiceInputDto[];
}

/**
 * Hotel fields an admin may write. `rating` / `reviewCount` are server-managed (recalculated
 * from reviews) and therefore rejected here (forbidNonWhitelisted).
 */
export class CreateHotelDto {
  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(150)
  name!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string;

  @ApiProperty()
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  location!: string;

  @ApiPropertyOptional({ type: [String], description: 'First image is the thumbnail' })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @IsUrl({ require_protocol: true }, { each: true })
  images?: string[];

  @ApiPropertyOptional({ enum: CATEGORY_IDS, isArray: true })
  @IsOptional()
  @IsArray()
  @Transform(lower)
  @IsIn(CATEGORY_IDS, { each: true })
  categories?: string[];

  @ApiPropertyOptional({ type: [OfferInputDto] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => OfferInputDto)
  offers?: OfferInputDto[];
}

export class UpdateHotelDto extends PartialType(CreateHotelDto) {}
