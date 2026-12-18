import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class ResetPasswordDto {
  @ApiProperty({ example: 'ana@staygo.ao' })
  @IsEmail({}, { message: 'Email deve ser válido' })
  @IsNotEmpty({ message: 'Email é obrigatório' })
  email: string;

  @ApiProperty({ example: '042817', description: '6-digit code received by email' })
  @IsString()
  @Matches(/^\d{6}$/, { message: 'O código deve ter 6 dígitos' })
  code: string;

  @ApiProperty({ minLength: 8 })
  @IsNotEmpty({ message: 'Nova palavra-passe é obrigatória' })
  @IsString()
  @MinLength(8, { message: 'A palavra-passe deve ter no mínimo 8 caracteres' })
  @MaxLength(128)
  newPassword: string;
}
