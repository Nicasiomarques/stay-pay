import { IsOptional, IsString, IsNotEmpty } from 'class-validator';

export class RefreshDto {
  /** Mobile sends it in the body; the dashboard omits it (HttpOnly cookie, `X-Client: dashboard`). */
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Refresh token é obrigatório' })
  refreshToken?: string;
}
