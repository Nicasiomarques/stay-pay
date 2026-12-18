import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';

export const USER_BOOKING_FILTERS = ['upcoming', 'completed', 'cancelled'] as const;
export type UserBookingFilter = (typeof USER_BOOKING_FILTERS)[number];

export class ListUserBookingsDto {
  @ApiPropertyOptional({ enum: USER_BOOKING_FILTERS })
  @IsOptional()
  @IsIn(USER_BOOKING_FILTERS as unknown as string[], { message: 'Filtro de estado inválido' })
  status?: UserBookingFilter;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 20, maximum: 50 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  perPage?: number = 20;
}
