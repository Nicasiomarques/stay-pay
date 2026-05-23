import { ApiProperty } from '@nestjs/swagger';

export class RoomResponseDto {
  @ApiProperty({ description: 'Room ID' })
  id: number;

  @ApiProperty({ description: 'Hotel ID' })
  hotelId: number;

  @ApiProperty({ description: 'Room type' })
  type: string;

  @ApiProperty({ description: 'Room price' })
  price: number;

  @ApiProperty({ description: 'Room capacity' })
  capacity: number;
}
