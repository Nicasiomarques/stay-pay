import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '@config/prisma/prisma.service';
import { CreateAdminDto } from './dto/create-admin.dto';
import { UpdateAdminDto } from './dto/update-admin.dto';
import { UserRole } from '@generated/prisma/client';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateAdminDto) {
    // Check if user already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new ConflictException('Email já está registrado');
    }

    // Validate hotel admin has hotelId
    if (dto.role === UserRole.HOTEL_ADMIN && !dto.hotelId) {
      throw new BadRequestException('Hotel admin deve ter um hotel associado');
    }

    // Validate hotel exists
    if (dto.hotelId) {
      const hotel = await this.prisma.hotel.findUnique({
        where: { id: dto.hotelId },
      });

      if (!hotel) {
        throw new NotFoundException('Hotel não encontrado');
      }
    }

    // Hash password
    const bcrypt = await import('bcrypt');
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    // Create admin user
    const admin = await this.prisma.user.create({
      data: {
        email: dto.email,
        password: hashedPassword,
        name: dto.name,
        phone: dto.phone,
        role: dto.role,
        hotelId: dto.hotelId,
      },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        hotelId: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return admin;
  }

  async findAll() {
    return this.prisma.user.findMany({
      where: {
        role: {
          in: [UserRole.HOTEL_ADMIN, UserRole.SUPERUSER],
        },
      },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        hotelId: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findByHotel(hotelId: number) {
    return this.prisma.user.findMany({
      where: {
        role: UserRole.HOTEL_ADMIN,
        hotelId,
      },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        hotelId: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  /** `hotelId` restricts the lookup to hotel admins of that hotel. */
  async findOne(id: number, hotelId?: number) {
    const admin = await this.prisma.user.findFirst({
      where: {
        id,
        ...(hotelId !== undefined
          ? { role: UserRole.HOTEL_ADMIN, hotelId }
          : { role: { in: [UserRole.HOTEL_ADMIN, UserRole.SUPERUSER] } }),
      },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        hotelId: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!admin) {
      throw new NotFoundException('Admin não encontrado');
    }

    return admin;
  }

  async update(id: number, dto: UpdateAdminDto) {
    const admin = await this.prisma.user.findFirst({
      where: {
        id,
        role: {
          in: [UserRole.HOTEL_ADMIN, UserRole.SUPERUSER],
        },
      },
    });

    if (!admin) {
      throw new NotFoundException('Admin não encontrado');
    }

    // Check if email is being changed and if it already exists
    if (dto.email && dto.email !== admin.email) {
      const existingUser = await this.prisma.user.findUnique({
        where: { email: dto.email },
      });

      if (existingUser) {
        throw new ConflictException('Email já está em uso');
      }
    }

    // Validate hotel admin has hotelId
    if (dto.role === UserRole.HOTEL_ADMIN && !dto.hotelId) {
      throw new BadRequestException('Hotel admin deve ter um hotel associado');
    }

    // Update admin
    const updatedAdmin = await this.prisma.user.update({
      where: { id },
      data: {
        ...(dto.email && { email: dto.email }),
        ...(dto.name && { name: dto.name }),
        ...(dto.phone !== undefined && { phone: dto.phone }),
        ...(dto.role && { role: dto.role }),
        ...(dto.hotelId !== undefined && { hotelId: dto.hotelId }),
      },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        hotelId: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return updatedAdmin;
  }

  async remove(id: number) {
    const admin = await this.prisma.user.findFirst({
      where: {
        id,
        role: {
          in: [UserRole.HOTEL_ADMIN, UserRole.SUPERUSER],
        },
      },
    });

    if (!admin) {
      throw new NotFoundException('Admin não encontrado');
    }

    await this.prisma.user.delete({
      where: { id },
    });

    return { success: true, message: 'Admin removido com sucesso' };
  }

  async getStats() {
    const [totalAdmins, totalHotelAdmins, totalSuperusers] = await Promise.all([
      this.prisma.user.count({
        where: {
          role: {
            in: [UserRole.HOTEL_ADMIN, UserRole.SUPERUSER],
          },
        },
      }),
      this.prisma.user.count({
        where: { role: UserRole.HOTEL_ADMIN },
      }),
      this.prisma.user.count({
        where: { role: UserRole.SUPERUSER },
      }),
    ]);

    return {
      total: totalAdmins,
      hotelAdmins: totalHotelAdmins,
      superusers: totalSuperusers,
    };
  }
}
