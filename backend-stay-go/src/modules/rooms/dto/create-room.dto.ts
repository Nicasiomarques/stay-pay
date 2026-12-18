import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNumber, IsInt, Min, Max, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateRoomDto {
  @ApiProperty({ description: 'Room type (e.g., Standard, Deluxe, Suite)' })
  @IsString()
  @IsNotEmpty()
  type: string;

  @ApiProperty({ description: 'Room price per night' })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ description: 'Room capacity (number of guests)' })
  @IsInt()
  @Min(1)
  capacity: number;

  @ApiPropertyOptional({ description: 'Number of identical units of this room type', default: 1 })
  @IsOptional()
  @IsInt({ message: 'A quantidade deve ser um número inteiro' })
  @Min(1, { message: 'A quantidade deve ser pelo menos 1' })
  @Max(1000)
  quantity?: number;
}
