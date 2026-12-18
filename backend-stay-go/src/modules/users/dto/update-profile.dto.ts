import { Type } from 'class-transformer';
import {
  IsString,
  IsOptional,
  IsBoolean,
  MaxLength,
  Matches,
  ValidateNested,
  IsObject,
} from 'class-validator';

class PreferencesDto {
  @IsOptional()
  @IsString()
  @MaxLength(10)
  language?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  currency?: string;

  @IsBoolean()
  @IsOptional()
  notifications?: boolean;
}

export class UpdateProfileDto {
  @IsString()
  @IsOptional()
  @MaxLength(100)
  name?: string;

  @IsString()
  @IsOptional()
  @MaxLength(30)
  @Matches(/^([+\d][\d\s()-]*)?$/, { message: 'Número de telefone inválido' })
  phone?: string;

  /** An https URL or an image data URL (uploads go through POST /users/avatar). */
  @IsString()
  @IsOptional()
  @MaxLength(4500000)
  @Matches(/^(https:\/\/\S+|data:image\/(png|jpeg|jpg|gif|webp);base64,\S+)$/, {
    message: 'Avatar deve ser um URL https ou uma imagem base64',
  })
  avatar?: string;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => PreferencesDto)
  preferences?: PreferencesDto;
}
