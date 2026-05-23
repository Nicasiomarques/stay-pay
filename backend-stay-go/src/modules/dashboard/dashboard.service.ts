import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@config/prisma/prisma.service';
import { UserRole } from '@prisma/client';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getHotelStats(hotelId: number, userRole: UserRole, userHotelId?: number) {
    // Check permissions
    if (userRole === UserRole.HOTEL_ADMIN && hotelId !== userHotelId) {
      throw new NotFoundException('Hotel não encontrado');
    }

    const hotel = await this.prisma.hotel.findUnique({
      where: { id: hotelId },
    });

    if (!hotel) {
      throw new NotFoundException('Hotel não encontrado');
    }

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Get all relevant stats in parallel
    const [
      totalBookings,
      confirmedBookings,
      pendingBookings,
      cancelledBookings,
      completedBookings,
      currentMonthRevenue,
      totalRevenue,
      totalReviews,
      averageRating,
      activeRooms,
    ] = await Promise.all([
      // Total bookings
      this.prisma.booking.count({
        where: { hotelId },
      }),
      // Confirmed bookings
      this.prisma.booking.count({
        where: { hotelId, status: 'CONFIRMED' },
      }),
      // Pending bookings
      this.prisma.booking.count({
        where: { hotelId, status: 'PENDING' },
      }),
      // Cancelled bookings
      this.prisma.booking.count({
        where: { hotelId, status: 'CANCELLED' },
      }),
      // Completed bookings
      this.prisma.booking.count({
        where: { hotelId, status: 'COMPLETED' },
      }),
      // Current month revenue
      this.prisma.booking.aggregate({
        where: {
          hotelId,
          status: { in: ['CONFIRMED', 'COMPLETED'] },
          createdAt: { gte: startOfMonth },
        },
        _sum: { totalPrice: true },
      }),
      // Total revenue
      this.prisma.booking.aggregate({
        where: {
          hotelId,
          status: { in: ['CONFIRMED', 'COMPLETED'] },
        },
        _sum: { totalPrice: true },
      }),
      // Total reviews
      this.prisma.review.count({
        where: { hotelId },
      }),
      // Average rating
      this.prisma.review.aggregate({
        where: { hotelId },
        _avg: { rating: true },
      }),
      // Active rooms
      this.prisma.room.count({
        where: { hotelId },
      }),
    ]);

    return {
      hotel: {
        id: hotel.id,
        name: hotel.name,
        location: hotel.location,
        rating: hotel.rating,
        basePrice: hotel.basePrice,
      },
      bookings: {
        total: totalBookings,
        confirmed: confirmedBookings,
        pending: pendingBookings,
        cancelled: cancelledBookings,
        completed: completedBookings,
      },
      revenue: {
        currentMonth: currentMonthRevenue._sum.totalPrice || 0,
        total: totalRevenue._sum.totalPrice || 0,
      },
      reviews: {
        total: totalReviews,
        averageRating: averageRating._avg.rating || 0,
      },
      rooms: {
        total: activeRooms,
      },
    };
  }

  async getSuperuserStats() {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    const [
      totalHotels,
      totalBookings,
      activeBookings,
      totalUsers,
      totalReviews,
      totalRevenue,
      monthlyRevenue,
      topHotels,
      recentBookings,
    ] = await Promise.all([
      // Total hotels
      this.prisma.hotel.count(),
      // Total bookings
      this.prisma.booking.count(),
      // Active bookings (not cancelled or completed)
      this.prisma.booking.count({
        where: { status: { in: ['PENDING', 'CONFIRMED'] } },
      }),
      // Total users
      this.prisma.user.count(),
      // Total reviews
      this.prisma.review.count(),
      // Total revenue
      this.prisma.booking.aggregate({
        where: { status: { in: ['CONFIRMED', 'COMPLETED'] } },
        _sum: { totalPrice: true },
      }),
      // Monthly revenue
      this.prisma.booking.aggregate({
        where: {
          status: { in: ['CONFIRMED', 'COMPLETED'] },
          createdAt: { gte: startOfMonth },
        },
        _sum: { totalPrice: true },
      }),
      // Top hotels by revenue
      this.prisma.hotel.findMany({
        take: 5,
        orderBy: { basePrice: 'desc' },
        select: {
          id: true,
          name: true,
          location: true,
          rating: true,
          basePrice: true,
          _count: {
            select: { bookings: true },
          },
        },
      }),
      // Recent bookings
      this.prisma.booking.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          status: true,
          totalPrice: true,
          checkIn: true,
          checkOut: true,
          createdAt: true,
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
      }),
    ]);

    return {
      overview: {
        totalHotels,
        totalBookings,
        activeBookings,
        totalUsers,
        totalReviews,
      },
      revenue: {
        total: totalRevenue._sum.totalPrice || 0,
        monthly: monthlyRevenue._sum.totalPrice || 0,
      },
      topHotels: topHotels.map((hotel) => ({
        ...hotel,
        totalBookings: hotel._count.bookings,
        _count: undefined,
      })),
      recentBookings,
    };
  }

  async getRevenueData(hotelId: number | null, period: string, userRole: UserRole, userHotelId?: number) {
    // Check permissions
    if (userRole === UserRole.HOTEL_ADMIN && hotelId && hotelId !== userHotelId) {
      throw new NotFoundException('Hotel não encontrado');
    }

    const now = new Date();
    let startDate: Date;
    let groupBy: string;

    switch (period) {
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        groupBy = 'day';
        break;
      case '30d':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        groupBy = 'day';
        break;
      case '90d':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        groupBy = 'week';
        break;
      case '1y':
        startDate = new Date(now.setFullYear(now.getFullYear() - 1));
        groupBy = 'month';
        break;
      default:
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        groupBy = 'day';
    }

    const whereClause: any = {
      status: { in: ['CONFIRMED', 'COMPLETED'] },
      createdAt: { gte: startDate },
    };

    if (hotelId) {
      whereClause.hotelId = hotelId;
    }

    // For simplicity, return aggregated data by month
    // In production, you might want to use raw SQL for better date grouping
    const bookings = await this.prisma.booking.findMany({
      where: whereClause,
      select: {
        createdAt: true,
        totalPrice: true,
        status: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    // Group by date (simplified - in production use proper date truncation)
    const revenueByDate = bookings.reduce((acc: any, booking) => {
      const date = booking.createdAt.toISOString().split('T')[0];
      if (!acc[date]) {
        acc[date] = { date, revenue: 0, count: 0 };
      }
      acc[date].revenue += Number(booking.totalPrice);
      acc[date].count += 1;
      return acc;
    }, {});

    return {
      period,
      data: Object.values(revenueByDate),
      totalRevenue: bookings.reduce((sum, b) => sum + Number(b.totalPrice), 0),
      totalBookings: bookings.length,
    };
  }

  async getRecentBookings(hotelId: number | null, limit: number, userRole: UserRole, userHotelId?: number) {
    // Check permissions
    if (userRole === UserRole.HOTEL_ADMIN && hotelId && hotelId !== userHotelId) {
      throw new NotFoundException('Hotel não encontrado');
    }

    const whereClause = hotelId ? { hotelId } : {};

    const bookings = await this.prisma.booking.findMany({
      where: whereClause,
      take: limit,
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        id: true,
        status: true,
        totalPrice: true,
        checkIn: true,
        checkOut: true,
        createdAt: true,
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

    return bookings;
  }

  async getOccupancyRate(hotelId: number, userRole: UserRole, userHotelId?: number) {
    // Check permissions
    if (userRole === UserRole.HOTEL_ADMIN && hotelId !== userHotelId) {
      throw new NotFoundException('Hotel não encontrado');
    }

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [totalRooms, monthlyBookings] = await Promise.all([
      this.prisma.room.count({
        where: { hotelId },
      }),
      this.prisma.booking.findMany({
        where: {
          hotelId,
          status: { in: ['CONFIRMED', 'COMPLETED'] },
          createdAt: { gte: startOfMonth },
        },
        select: {
          checkIn: true,
          checkOut: true,
        },
      }),
    ]);

    // Calculate occupancy (simplified)
    // In production, you'd calculate actual room nights
    const totalRoomNights = totalRooms * 30; // Approximate
    const bookedRoomNights = monthlyBookings.length * 2; // Average 2 nights per booking

    const occupancyRate = totalRoomNights > 0
      ? Math.round((bookedRoomNights / totalRoomNights) * 100)
      : 0;

    return {
      hotelId,
      occupancyRate,
      totalRooms,
      currentMonth: {
        totalBookings: monthlyBookings.length,
      },
    };
  }
}
