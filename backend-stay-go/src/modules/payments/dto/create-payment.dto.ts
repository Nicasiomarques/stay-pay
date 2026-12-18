import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Matches, Min } from 'class-validator';

export class CreatePaymentDto {
  @ApiProperty({ example: 42 })
  @IsInt({ message: 'O ID da reserva deve ser um número inteiro' })
  @Min(1)
  bookingId: number;

  @ApiProperty({ enum: ['card', 'mobile-money'], example: 'mobile-money' })
  @IsIn(['card', 'mobile-money'], { message: 'Método de pagamento inválido' })
  method: 'card' | 'mobile-money';

  @ApiPropertyOptional({
    example: '+244923456789',
    description: 'Obrigatório para mobile money. Formato +2449XXXXXXXX ou 9XXXXXXXX',
  })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.replace(/[\s-]/g, '') : value))
  @IsString()
  @Matches(/^(\+244)?9\d{8}$/, {
    message: 'Número de telefone inválido (use +2449XXXXXXXX ou 9XXXXXXXX)',
  })
  phoneNumber?: string;
}

export function normalizeAngolanPhone(phone: string): string {
  const digits = phone.replace(/[\s-]/g, '');
  return digits.startsWith('+244') ? digits : `+244${digits}`;
}
