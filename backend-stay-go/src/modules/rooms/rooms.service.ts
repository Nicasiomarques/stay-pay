import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Room } from '@generated/prisma/client';
import { PrismaService } from '@config/prisma/prisma.service';
import {
  overlappingBookingsWhere,
  isRoomAvailable,
  remainingUnits,
} from '@modules/bookings/booking-availability';
import { parseDate } from '@modules/bookings/pricing';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { RoomAvailabilityResponseDto, RoomResponseDto } from './dto/room-response.dto';
import { AvailabilityQueryDto } from './dto/availability-query.dto';

@Injectable()
export class RoomsService {
  private readonly logger = new Logger(RoomsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getRoomsByHotel(hotelId: number): Promise<RoomResponseDto[]> {
    const rooms = await this.prisma.room.findMany({
      where: { hotelId },
      orderBy: { price: 'asc' },
    });
    return rooms.map((r) => this.mapToDTO(r));
  }

  async getRoomById(hotelId: number, id: number): Promise<RoomResponseDto> {
    return this.mapToDTO(await this.findInHotel(hotelId, id));
  }

  async getAvailability(
    hotelId: number,
    query: AvailabilityQueryDto,
  ): Promise<RoomAvailabilityResponseDto> {
    const hotel = await this.prisma.hotel.findUnique({
      where: { id: hotelId },
      select: { id: true },
    });
    if (!hotel) throw new NotFoundException('Hotel não encontrado');

    const checkIn = parseDate(query.checkIn, 'checkIn');
    const checkOut = parseDate(query.checkOut, 'checkOut');
    if (checkOut.getTime() <= checkIn.getTime()) {
      throw new BadRequestException('A data de check-out deve ser posterior ao check-in');
    }
    const guests = query.guests ?? 1;

    const rooms = await this.prisma.room.findMany({
      where: { hotelId },
      orderBy: { price: 'asc' },
    });
    const counts = rooms.length
      ? await this.prisma.booking.groupBy({
          by: ['roomId'],
          where: overlappingBookingsWhere({ roomIds: rooms.map((r) => r.id), checkIn, checkOut }),
          _count: { _all: true },
        })
      : [];
    const overlapByRoom = new Map(counts.map((c) => [c.roomId, c._count._all]));

    const items = rooms.map((room) => {
      const overlapping = overlapByRoom.get(room.id) ?? 0;
      return {
        id: room.id,
        type: room.type,
        price: Number(room.price),
        capacity: room.capacity,
        quantity: room.quantity,
        remaining: remainingUnits(room.quantity, overlapping),
        available: isRoomAvailable(room, overlapping, guests),
      };
    });
    return { available: items.some((r) => r.available), rooms: items };
  }

  async createRoom(hotelId: number, data: CreateRoomDto): Promise<RoomResponseDto> {
    const hotel = await this.prisma.hotel.findUnique({
      where: { id: hotelId },
      select: { id: true },
    });
    if (!hotel) throw new NotFoundException('Hotel não encontrado');
    const room = await this.prisma.room.create({
      data: {
        hotelId,
        type: data.type,
        price: data.price,
        capacity: data.capacity,
        quantity: data.quantity ?? 1,
      },
    });
    this.logger.log(`Room created: ${room.id} for hotel ${hotelId}`);
    return this.mapToDTO(room);
  }

  async updateRoom(hotelId: number, id: number, data: UpdateRoomDto): Promise<RoomResponseDto> {
    await this.findInHotel(hotelId, id);
    const room = await this.prisma.room.update({
      where: { id },
      data: {
        ...(data.type !== undefined && { type: data.type }),
        ...(data.price !== undefined && { price: data.price }),
        ...(data.capacity !== undefined && { capacity: data.capacity }),
        ...(data.quantity !== undefined && { quantity: data.quantity }),
      },
    });
    this.logger.log(`Room updated: ${room.id}`);
    return this.mapToDTO(room);
  }

  async deleteRoom(hotelId: number, id: number): Promise<void> {
    await this.findInHotel(hotelId, id);
    await this.prisma.room.delete({ where: { id } });
    this.logger.log(`Room deleted: ${id}`);
  }

  /** 404 unless the room exists AND belongs to the hotel in the URL. */
  private async findInHotel(hotelId: number, id: number): Promise<Room> {
    const room = await this.prisma.room.findUnique({ where: { id } });
    if (!room || room.hotelId !== hotelId) {
      throw new NotFoundException('Quarto não encontrado');
    }
    return room;
  }

  private mapToDTO(room: Room): RoomResponseDto {
    return {
      id: room.id,
      hotelId: room.hotelId,
      type: room.type,
      price: Number(room.price),
      capacity: room.capacity,
      quantity: room.quantity,
    };
  }
}
