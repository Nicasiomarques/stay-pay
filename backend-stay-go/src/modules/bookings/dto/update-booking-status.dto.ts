import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BookingStatus } from '@generated/prisma/client';

export class UpdateBookingStatusDto {
  @ApiProperty({
    enum: BookingStatus,
    example: BookingStatus.CONFIRMED,
    description: 'New booking status',
  })
  @IsEnum(BookingStatus)
  status: BookingStatus;

  @ApiPropertyOptional({
    example: 'Quarto em manutenção',
    description:
      'Only used with CANCELLED (stored as cancellationReason; default "Cancelada pelo hotel")',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}
