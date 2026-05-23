import {
  Injectable,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '@config/prisma/prisma.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { RoomResponseDto } from './dto/room-response.dto';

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

  async getRoomById(id: number): Promise<RoomResponseDto> {
    const room = await this.prisma.room.findUnique({
      where: { id },
    });

    if (!room) {
      throw new NotFoundException('Quarto não encontrado');
    }

    return this.mapToDTO(room);
  }

  async createRoom(hotelId: number, data: CreateRoomDto): Promise<RoomResponseDto> {
    const room = await this.prisma.room.create({
      data: {
        hotelId,
        type: data.type,
        price: data.price,
        capacity: data.capacity,
      },
    });

    this.logger.log(`Room created: ${room.id} for hotel ${hotelId}`);
    return this.mapToDTO(room);
  }

  async updateRoom(id: number, data: UpdateRoomDto): Promise<RoomResponseDto> {
    const room = await this.prisma.room.update({
      where: { id },
      data: {
        ...(data.type !== undefined && { type: data.type }),
        ...(data.price !== undefined && { price: data.price }),
        ...(data.capacity !== undefined && { capacity: data.capacity }),
      },
    });

    this.logger.log(`Room updated: ${room.id}`);
    return this.mapToDTO(room);
  }

  async deleteRoom(id: number): Promise<void> {
    await this.prisma.room.delete({
      where: { id },
    });

    this.logger.log(`Room deleted: ${id}`);
  }

  private mapToDTO(room: any): RoomResponseDto {
    return {
      id: room.id,
      hotelId: room.hotelId,
      type: room.type,
      price: Number(room.price),
      capacity: room.capacity,
    };
  }
}
