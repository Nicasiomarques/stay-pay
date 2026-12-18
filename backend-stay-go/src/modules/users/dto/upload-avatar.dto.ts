import { IsString, IsNotEmpty, MaxLength, Matches } from 'class-validator';

export class UploadAvatarDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(4500000) // Limite de ~3MB em binário (~4.5MB em base64)
  @Matches(/^data:image\/(png|jpeg|jpg|gif|webp);base64,.+$/, {
    message:
      'Avatar deve ser uma string base64 válida de uma imagem (png, jpeg, jpg, gif, webp) com máximo de 3MB',
  })
  avatar: string;
}
