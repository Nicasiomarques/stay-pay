import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { RoomsService } from './rooms.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { RoomAvailabilityResponseDto, RoomResponseDto } from './dto/room-response.dto';
import { AvailabilityQueryDto } from './dto/availability-query.dto';
import { JwtAuthGuard } from '@config/jwt/jwt-auth.guard';
import { RolesGuard } from '@common/guards/roles.guard';
import { Roles } from '@common/decorators/roles.decorator';
import { CurrentUser } from '@common/decorators/current-user.decorator';
import { assertHotelAccess, HotelScopedUser } from '@common/utils/hotel-access';

@ApiTags('Rooms')
@Controller({
  version: '1',
  path: 'hotels/:hotelId/rooms',
})
export class RoomsController {
  constructor(private readonly roomsService: RoomsService) {}

  @Get()
  @ApiOperation({ summary: 'List all rooms for a hotel' })
  @ApiResponse({
    status: 200,
    description: 'Rooms retrieved successfully',
    type: [RoomResponseDto],
  })
  @ApiParam({ name: 'hotelId', description: 'Hotel ID', type: Number })
  async findAll(@Param('hotelId', ParseIntPipe) hotelId: number) {
    return this.roomsService.getRoomsByHotel(hotelId);
  }

  // Must stay above ':id' so "availability" is not parsed as a room id.
  @Get('availability')
  @ApiOperation({ summary: 'Room availability for a date range (public)' })
  @ApiResponse({ status: 200, type: RoomAvailabilityResponseDto })
  @ApiResponse({ status: 400, description: 'Datas inválidas' })
  @ApiResponse({ status: 404, description: 'Hotel não encontrado' })
  @ApiParam({ name: 'hotelId', description: 'Hotel ID', type: Number })
  async availability(
    @Param('hotelId', ParseIntPipe) hotelId: number,
    @Query() query: AvailabilityQueryDto,
  ): Promise<RoomAvailabilityResponseDto> {
    return this.roomsService.getAvailability(hotelId, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get room by ID' })
  @ApiResponse({
    status: 200,
    description: 'Room retrieved successfully',
    type: RoomResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Room not found' })
  @ApiParam({ name: 'hotelId', description: 'Hotel ID', type: Number })
  @ApiParam({ name: 'id', description: 'Room ID', type: Number })
  async findOne(
    @Param('hotelId', ParseIntPipe) hotelId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.roomsService.getRoomById(hotelId, id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth('JWT-auth')
  @Roles('SUPERUSER', 'HOTEL_ADMIN')
  @ApiOperation({ summary: 'Create a new room for a hotel' })
  @ApiResponse({ status: 201, description: 'Room created successfully' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 403, description: 'Só pode gerir o seu próprio hotel' })
  @ApiParam({ name: 'hotelId', description: 'Hotel ID', type: Number })
  async create(
    @Param('hotelId', ParseIntPipe) hotelId: number,
    @Body() data: CreateRoomDto,
    @CurrentUser() user: HotelScopedUser,
  ) {
    assertHotelAccess(user, hotelId);
    return this.roomsService.createRoom(hotelId, data);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth('JWT-auth')
  @Roles('SUPERUSER', 'HOTEL_ADMIN')
  @ApiOperation({ summary: 'Update room' })
  @ApiResponse({ status: 200, description: 'Room updated successfully' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 404, description: 'Room not found' })
  @ApiParam({ name: 'hotelId', description: 'Hotel ID', type: Number })
  @ApiParam({ name: 'id', description: 'Room ID', type: Number })
  async update(
    @Param('hotelId', ParseIntPipe) hotelId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() data: UpdateRoomDto,
    @CurrentUser() user: HotelScopedUser,
  ) {
    assertHotelAccess(user, hotelId);
    return this.roomsService.updateRoom(hotelId, id, data);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth('JWT-auth')
  @Roles('SUPERUSER', 'HOTEL_ADMIN')
  @ApiOperation({ summary: 'Delete room' })
  @ApiResponse({ status: 200, description: 'Room deleted successfully' })
  @ApiResponse({ status: 404, description: 'Room not found' })
  @ApiParam({ name: 'hotelId', description: 'Hotel ID', type: Number })
  @ApiParam({ name: 'id', description: 'Room ID', type: Number })
  async delete(
    @Param('hotelId', ParseIntPipe) hotelId: number,
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: HotelScopedUser,
  ) {
    assertHotelAccess(user, hotelId);
    return this.roomsService.deleteRoom(hotelId, id);
  }
}
