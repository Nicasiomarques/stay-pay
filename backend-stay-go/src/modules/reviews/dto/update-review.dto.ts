import { IsInt, IsString, IsOptional, Min, Max, Length } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateReviewDto {
  @ApiPropertyOptional({
    description: 'Rating from 1 to 5',
    example: 4,
    minimum: 1,
    maximum: 5,
  })
  @IsOptional()
  @IsInt({ message: 'A avaliação deve ser um número inteiro' })
  @Min(1, { message: 'A avaliação deve ser entre 1 e 5' })
  @Max(5, { message: 'A avaliação deve ser entre 1 e 5' })
  rating?: number;

  @ApiPropertyOptional({
    description: 'Review comment (10-1000 characters)',
    example: 'Boa experiência, mas poderia melhorar.',
    minLength: 10,
    maxLength: 1000,
  })
  @IsOptional()
  @IsString({ message: 'O comentário deve ser uma string' })
  @Length(10, 1000, {
    message: 'O comentário deve ter entre 10 e 1000 caracteres',
  })
  comment?: string;
}
