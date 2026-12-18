import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '@config/prisma/prisma.service';
import { CreateStaffDto } from './dto/create-staff.dto';
import { UpdateStaffDto } from './dto/update-staff.dto';
import { Prisma, UserRole } from '@generated/prisma/client';
import { CurrentUserData } from '@common/decorators/current-user.decorator';
import { assertHotelAccess } from '@common/utils/hotel-access';

@Injectable()
export class StaffService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateStaffDto, user: CurrentUserData) {
    assertHotelAccess(user, dto.hotelId);

    // Check if email already exists
    const existingStaff = await this.prisma.staff.findUnique({
      where: { email: dto.email },
    });

    if (existingStaff) {
      throw new ConflictException('Email já está registrado');
    }

    // Validate hotel exists
    const hotel = await this.prisma.hotel.findUnique({
      where: { id: dto.hotelId },
    });

    if (!hotel) {
      throw new NotFoundException('Hotel não encontrado');
    }

    // Create staff member
    const staff = await this.prisma.staff.create({
      data: {
        name: dto.name,
        email: dto.email,
        phone: dto.phone,
        position: dto.position,
        isActive: dto.isActive ?? true,
        hotelId: dto.hotelId,
        createdById: user.id,
      },
      include: {
        hotel: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return staff;
  }

  async findAll(hotelId?: number, userRole?: UserRole, userHotelId?: number | null) {
    const whereClause: Prisma.StaffWhereInput = {};

    if (hotelId) {
      // Check permissions
      if (userRole === UserRole.HOTEL_ADMIN && hotelId !== userHotelId) {
        return []; // Hotel admin can only see staff from their own hotel
      }
      whereClause.hotelId = hotelId;
    } else if (userRole === UserRole.HOTEL_ADMIN) {
      // Hotel admin without hotelId filter only sees their hotel's staff
      whereClause.hotelId = userHotelId as number; // a HOTEL_ADMIN always has a hotelId
    }

    return this.prisma.staff.findMany({
      where: whereClause,
      include: {
        hotel: {
          select: {
            id: true,
            name: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: number, user: CurrentUserData) {
    const staff = await this.prisma.staff.findUnique({
      where: { id },
      include: {
        hotel: {
          select: {
            id: true,
            name: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!staff) {
      throw new NotFoundException('Staff não encontrado');
    }

    assertHotelAccess(user, staff.hotelId);

    return staff;
  }

  async update(id: number, dto: UpdateStaffDto, user: CurrentUserData) {
    // First check if staff exists and user has permission
    const staff = await this.findOne(id, user);

    // Check if email is being changed and if it already exists
    if (dto.email && dto.email !== staff.email) {
      const existingStaff = await this.prisma.staff.findUnique({
        where: { email: dto.email },
      });

      if (existingStaff) {
        throw new ConflictException('Email já está em uso');
      }
    }

    // Update staff
    const updatedStaff = await this.prisma.staff.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.email !== undefined && { email: dto.email }),
        ...(dto.phone !== undefined && { phone: dto.phone }),
        ...(dto.position !== undefined && { position: dto.position }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      },
      include: {
        hotel: {
          select: {
            id: true,
            name: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return updatedStaff;
  }

  async remove(id: number, user: CurrentUserData) {
    // First check if staff exists and user has permission
    await this.findOne(id, user);

    await this.prisma.staff.delete({
      where: { id },
    });

    return { success: true, message: 'Staff removido com sucesso' };
  }

  async getStats(hotelId?: number, userRole?: UserRole, userHotelId?: number | null) {
    const whereClause: Prisma.StaffWhereInput = {};

    if (hotelId) {
      if (userRole === UserRole.HOTEL_ADMIN && hotelId !== userHotelId) {
        return { total: 0, active: 0, inactive: 0 };
      }
      whereClause.hotelId = hotelId;
    } else if (userRole === UserRole.HOTEL_ADMIN) {
      whereClause.hotelId = userHotelId as number; // a HOTEL_ADMIN always has a hotelId
    }

    const [total, active, inactive] = await Promise.all([
      this.prisma.staff.count({ where: whereClause }),
      this.prisma.staff.count({ where: { ...whereClause, isActive: true } }),
      this.prisma.staff.count({ where: { ...whereClause, isActive: false } }),
    ]);

    return { total, active, inactive };
  }
}
