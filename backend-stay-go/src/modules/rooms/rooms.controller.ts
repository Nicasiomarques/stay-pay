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
import { RoomResponseDto } from './dto/room-response.dto';
import { JwtAuthGuard } from '@config/jwt/jwt-auth.guard';
import { RolesGuard } from '@common/guards/roles.guard';
import { Roles } from '@common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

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
    return this.roomsService.getRoomById(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth('JWT-auth')
  @Roles('SUPERUSER', 'HOTEL_ADMIN')
  @ApiOperation({ summary: 'Create a new room for a hotel' })
  @ApiResponse({ status: 201, description: 'Room created successfully' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiParam({ name: 'hotelId', description: 'Hotel ID', type: Number })
  async create(
    @Param('hotelId', ParseIntPipe) hotelId: number,
    @Body() data: CreateRoomDto,
  ) {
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
  ) {
    return this.roomsService.updateRoom(id, data);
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
  ) {
    return this.roomsService.deleteRoom(id);
  }
}
