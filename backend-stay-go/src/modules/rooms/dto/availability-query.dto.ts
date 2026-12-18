import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsISO8601, IsOptional, Max, Min } from 'class-validator';

export class AvailabilityQueryDto {
  @ApiProperty({ example: '2027-01-10' })
  @IsISO8601({}, { message: 'Data de check-in inválida' })
  checkIn: string;

  @ApiProperty({ example: '2027-01-12' })
  @IsISO8601({}, { message: 'Data de check-out inválida' })
  checkOut: string;

  @ApiPropertyOptional({ example: 2, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(20)
  guests?: number = 1;
}
