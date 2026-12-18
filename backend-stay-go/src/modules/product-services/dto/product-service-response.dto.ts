import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ProductServiceResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  hotelId: number;

  @ApiProperty()
  name: string;

  @ApiPropertyOptional()
  imageUrl?: string;
}
