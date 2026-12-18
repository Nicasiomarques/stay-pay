import { IsInt, IsString, IsOptional, Min, Max, Length } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateReviewDto {
  @ApiProperty({
    description: 'Rating from 1 to 5',
    example: 5,
    minimum: 1,
    maximum: 5,
  })
  @IsInt({ message: 'A avaliação deve ser um número inteiro' })
  @Min(1, { message: 'A avaliação deve ser entre 1 e 5' })
  @Max(5, { message: 'A avaliação deve ser entre 1 e 5' })
  rating: number;

  @ApiProperty({
    description: 'Review comment (10-1000 characters)',
    example: 'Excelente experiência! Recomendo.',
    minLength: 10,
    maxLength: 1000,
  })
  @IsString({ message: 'O comentário deve ser uma string' })
  @Length(10, 1000, {
    message: 'O comentário deve ter entre 10 e 1000 caracteres',
  })
  comment: string;

  @ApiPropertyOptional({
    description: 'Booking ID (optional - for review per booking)',
    example: 123,
  })
  @IsOptional()
  @IsInt({ message: 'O ID da reserva deve ser um número inteiro' })
  bookingId?: number;
}
