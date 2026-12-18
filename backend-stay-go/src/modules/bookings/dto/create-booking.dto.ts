import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsIn,
  IsInt,
  IsISO8601,
  IsOptional,
  IsString,
  Length,
  Max,
  Min,
} from 'class-validator';

export class CreateBookingDto {
  @ApiProperty({ example: 1 })
  @IsInt({ message: 'O ID do hotel deve ser um número inteiro' })
  @Min(1)
  hotelId: number;

  @ApiPropertyOptional({
    example: 3,
    description: 'Obrigatório excepto em reservas por horas de pensões',
  })
  @IsOptional()
  @IsInt({ message: 'O ID do quarto deve ser um número inteiro' })
  @Min(1)
  roomId?: number;

  @ApiProperty({
    example: '2027-01-10',
    description: 'ISO 8601 (data ou data/hora para reservas por horas)',
  })
  @IsISO8601({}, { message: 'Data de check-in inválida' })
  checkIn: string;

  @ApiPropertyOptional({ example: '2027-01-12', description: 'Obrigatório em estadias por noite' })
  @IsOptional()
  @IsISO8601({}, { message: 'Data de check-out inválida' })
  checkOut?: string;

  @ApiPropertyOptional({
    example: 4,
    description: 'Pensão: duração em horas (deve existir um preço para ela)',
  })
  @IsOptional()
  @IsInt({ message: 'A duração deve ser um número inteiro de horas' })
  @Min(1)
  @Max(24)
  hours?: number;

  @ApiProperty({ example: 2 })
  @IsInt({ message: 'O número de hóspedes deve ser um número inteiro' })
  @Min(1, { message: 'Deve haver pelo menos 1 hóspede' })
  @Max(20)
  guests: number;

  @ApiPropertyOptional({ example: 'Maria Silva' })
  @IsOptional()
  @IsString()
  @Length(2, 100, { message: 'O nome deve ter entre 2 e 100 caracteres' })
  guestName?: string;

  @ApiPropertyOptional({ example: 'maria@example.com' })
  @IsOptional()
  @IsEmail({}, { message: 'Email inválido' })
  guestEmail?: string;

  @ApiPropertyOptional({ example: '+244923456789' })
  @IsOptional()
  @IsString()
  @Length(6, 20, { message: 'Telefone inválido' })
  guestPhone?: string;

  @ApiProperty({ enum: ['card', 'mobile-money'], example: 'mobile-money' })
  @IsIn(['card', 'mobile-money'], { message: 'Método de pagamento inválido' })
  paymentMethod: 'card' | 'mobile-money';
}
