import { IsString, IsEmail, IsOptional, IsBoolean, IsInt } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateStaffDto {
  @ApiProperty({ example: 'John Doe' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'john@example.com' })
  @IsEmail()
  email: string;

  @ApiPropertyOptional({ example: '+244 923 456 789' })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({ example: 'Receptionist', description: 'Job position' })
  @IsString()
  position: string;

  @ApiPropertyOptional({ example: true, description: 'Is staff member active' })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiProperty({ example: 1, description: 'Hotel ID' })
  @IsInt()
  hotelId: number;
}
