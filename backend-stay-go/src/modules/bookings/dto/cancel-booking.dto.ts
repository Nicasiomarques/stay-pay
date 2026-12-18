import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class CancelBookingDto {
  @ApiPropertyOptional({ example: 'Mudança de planos' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}
