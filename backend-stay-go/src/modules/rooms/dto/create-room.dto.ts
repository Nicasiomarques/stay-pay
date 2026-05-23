import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsInt, Min, IsNotEmpty } from 'class-validator';

export class CreateRoomDto {
  @ApiProperty({ description: 'Room type (e.g., Standard, Deluxe, Suite)' })
  @IsString()
  @IsNotEmpty()
  type: string;

  @ApiProperty({ description: 'Room price per night' })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ description: 'Room capacity (number of guests)' })
  @IsInt()
  @Min(1)
  capacity: number;
}
