import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '@config/prisma/prisma.service';
import { UpdateBookingStatusDto } from './dto/update-booking-status.dto';
import { UserRole, BookingStatus } from '@prisma/client';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    userRole: UserRole,
    userId?: number,
    userHotelId?: number,
    hotelId?: number,
    status?: BookingStatus,
  ) {
    const whereClause: any = {};

    // Regular users can only see their own bookings
    if (userRole === UserRole.USER) {
      whereClause.userId = userId;
    }
    // Hotel admins can only see bookings from their hotel
    else if (userRole === UserRole.HOTEL_ADMIN) {
      if (hotelId && hotelId !== userHotelId) {
        return []; // Cannot see other hotel's bookings
      }
      whereClause.hotelId = hotelId || userHotelId;
    }
    // Superusers can see all bookings, optionally filtered by hotel
    else if (userRole === UserRole.SUPERUSER && hotelId) {
      whereClause.hotelId = hotelId;
    }

    if (status) {
      whereClause.status = status;
    }

    const bookings = await this.prisma.booking.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        hotel: {
          select: {
            id: true,
            name: true,
            location: true,
            imageUrl: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return bookings;
  }

  async findOne(
    id: number,
    userRole: UserRole,
    userId?: number,
    userHotelId?: number,
  ) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        hotel: {
          select: {
            id: true,
            name: true,
            location: true,
            imageUrl: true,
          },
        },
      },
    });

    if (!booking) {
      throw new NotFoundException('Reserva não encontrada');
    }

    // Check permissions
    if (userRole === UserRole.USER && booking.userId !== userId) {
      throw new ForbiddenException('Você não tem permissão para ver esta reserva');
    }

    if (userRole === UserRole.HOTEL_ADMIN && booking.hotelId !== userHotelId) {
      throw new ForbiddenException('Você não tem permissão para ver esta reserva');
    }

    return booking;
  }

  async updateStatus(
    id: number,
    dto: UpdateBookingStatusDto,
    userRole: UserRole,
    userHotelId?: number,
  ) {
    // First, get the booking to check permissions
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: {
        hotel: true,
      },
    });

    if (!booking) {
      throw new NotFoundException('Reserva não encontrada');
    }

    // Check permissions
    if (userRole === UserRole.HOTEL_ADMIN && booking.hotelId !== userHotelId) {
      throw new ForbiddenException('Você não tem permissão para atualizar esta reserva');
    }

    // Validate status transitions
    const validTransitions: Record<BookingStatus, BookingStatus[]> = {
      PENDING: ['CONFIRMED', 'CANCELLED'],
      CONFIRMED: ['COMPLETED', 'CANCELLED'],
      COMPLETED: [],
      CANCELLED: [],
    };

    const currentStatus = booking.status as BookingStatus;
    const newStatus = dto.status;

    if (!validTransitions[currentStatus].includes(newStatus)) {
      throw new ForbiddenException(
        `Transição de status inválida: ${currentStatus} → ${newStatus}`
      );
    }

    // Update status
    const updatedBooking = await this.prisma.booking.update({
      where: { id },
      data: { status: newStatus },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        hotel: {
          select: {
            id: true,
            name: true,
            location: true,
          },
        },
      },
    });

    return updatedBooking;
  }

  async getStats(
    userRole: UserRole,
    userId?: number,
    userHotelId?: number,
    hotelId?: number,
  ) {
    const whereClause: any = {};

    if (userRole === UserRole.USER) {
      whereClause.userId = userId;
    } else if (userRole === UserRole.HOTEL_ADMIN) {
      whereClause.hotelId = hotelId || userHotelId;
    } else if (userRole === UserRole.SUPERUSER && hotelId) {
      whereClause.hotelId = hotelId;
    }

    const [
      total,
      pending,
      confirmed,
      completed,
      cancelled,
      totalRevenue,
    ] = await Promise.all([
      this.prisma.booking.count({ where: whereClause }),
      this.prisma.booking.count({ where: { ...whereClause, status: 'PENDING' } }),
      this.prisma.booking.count({ where: { ...whereClause, status: 'CONFIRMED' } }),
      this.prisma.booking.count({ where: { ...whereClause, status: 'COMPLETED' } }),
      this.prisma.booking.count({ where: { ...whereClause, status: 'CANCELLED' } }),
      this.prisma.booking.aggregate({
        where: {
          ...whereClause,
          status: { in: ['CONFIRMED', 'COMPLETED'] },
        },
        _sum: { totalPrice: true },
      }),
    ]);

    return {
      total,
      pending,
      confirmed,
      completed,
      cancelled,
      totalRevenue: totalRevenue._sum.totalPrice || 0,
    };
  }
}
