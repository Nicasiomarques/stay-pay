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

  @ApiProperty({ description: 'Number of identical units of this room type' })
  quantity: number;
}

export class RoomAvailabilityItemDto {
  @ApiProperty() id: number;
  @ApiProperty() type: string;
  @ApiProperty() price: number;
  @ApiProperty() capacity: number;
  @ApiProperty() quantity: number;
  @ApiProperty({ description: 'Units still free for the requested dates' }) remaining: number;
  @ApiProperty({ description: 'remaining > 0 and capacity >= guests' }) available: boolean;
}

export class RoomAvailabilityResponseDto {
  @ApiProperty({ description: 'At least one room is available' }) available: boolean;
  @ApiProperty({ type: [RoomAvailabilityItemDto] }) rooms: RoomAvailabilityItemDto[];
}
