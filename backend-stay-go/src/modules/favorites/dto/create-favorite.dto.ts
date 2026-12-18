import { IsInt, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateFavoriteDto {
  @ApiProperty({
    description: 'Hotel ID to add to favorites',
    example: 1,
    minimum: 1,
  })
  @IsInt({ message: 'O ID do hotel deve ser um número inteiro' })
  @Min(1, { message: 'O ID do hotel é obrigatório' })
  hotelId: number;
}
