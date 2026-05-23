import { IsEmail, IsString, IsOptional, IsEnum, MinLength, IsInt } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';

export class CreateAdminDto {
  @ApiProperty({ example: 'admin@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Admin123!' })
  @IsString()
  @MinLength(8)
  password: string;

  @ApiProperty({ example: 'John Admin' })
  @IsString()
  name: string;

  @ApiProperty({ example: '+244 923 456 789' })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({ enum: UserRole, example: UserRole.HOTEL_ADMIN })
  @IsEnum(UserRole)
  role: UserRole;

  @ApiProperty({ example: 1, description: 'Hotel ID (required for HOTEL_ADMIN)' })
  @IsInt()
  @IsOptional()
  hotelId?: number;
}
