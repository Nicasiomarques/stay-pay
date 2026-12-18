import { IsOptional, IsString, IsNotEmpty } from 'class-validator';

export class LogoutDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Refresh token inválido' })
  refreshToken?: string;
}
