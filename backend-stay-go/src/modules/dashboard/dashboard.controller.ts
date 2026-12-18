import { Controller, Get, Query, UseGuards, Param } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '@config/jwt/jwt-auth.guard';
import { RolesGuard } from '@common/guards/roles.guard';
import { Roles } from '@common/decorators/roles.decorator';
import { CurrentUser, CurrentUserData } from '@common/decorators/current-user.decorator';
import { UserRole } from '@generated/prisma/client';

@ApiTags('dashboard')
@Controller('dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('stats')
  @Roles(UserRole.SUPERUSER, UserRole.HOTEL_ADMIN)
  @ApiOperation({ summary: 'Get dashboard statistics' })
  @ApiQuery({ name: 'hotelId', required: false, type: Number })
  @ApiResponse({
    status: 200,
    description: 'Dashboard statistics',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - cannot access other hotel',
  })
  async getStats(
    @Query('hotelId') hotelId: string | undefined,
    @CurrentUser() user: CurrentUserData,
  ) {
    const hotelIdNum = hotelId ? parseInt(hotelId) : user.hotelId;

    if (user.role === UserRole.SUPERUSER && !hotelId) {
      // Superuser without hotelId gets aggregated stats
      return this.dashboardService.getSuperuserStats();
    }

    // A HOTEL_ADMIN always has a hotelId; a SUPERUSER reaching here passed one explicitly.
    return this.dashboardService.getHotelStats(hotelIdNum as number, user.role, user.hotelId);
  }

  @Get('revenue')
  @Roles(UserRole.SUPERUSER, UserRole.HOTEL_ADMIN)
  @ApiOperation({ summary: 'Get revenue data over time' })
  @ApiQuery({ name: 'hotelId', required: false, type: Number })
  @ApiQuery({ name: 'period', required: false, enum: ['7d', '30d', '90d', '1y'], example: '30d' })
  @ApiResponse({
    status: 200,
    description: 'Revenue data',
  })
  async getRevenueData(
    @Query('hotelId') hotelId: string | undefined,
    @Query('period') period: string = '30d',
    @CurrentUser() user: CurrentUserData,
  ) {
    const hotelIdNum = hotelId ? parseInt(hotelId) : user.hotelId;

    return this.dashboardService.getRevenueData(hotelIdNum, period, user.role, user.hotelId);
  }

  @Get('bookings')
  @Roles(UserRole.SUPERUSER, UserRole.HOTEL_ADMIN)
  @ApiOperation({ summary: 'Get recent bookings' })
  @ApiQuery({ name: 'hotelId', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 20 })
  @ApiResponse({
    status: 200,
    description: 'Recent bookings',
  })
  async getRecentBookings(
    @Query('hotelId') hotelId: string | undefined,
    @Query('limit') limit: string = '20',
    @CurrentUser() user: CurrentUserData,
  ) {
    const hotelIdNum = hotelId ? parseInt(hotelId) : user.hotelId;
    const limitNum = parseInt(limit) || 20;

    return this.dashboardService.getRecentBookings(hotelIdNum, limitNum, user.role, user.hotelId);
  }

  @Get('occupancy/:hotelId')
  @Roles(UserRole.SUPERUSER, UserRole.HOTEL_ADMIN)
  @ApiOperation({ summary: 'Get occupancy rate for a hotel' })
  @ApiParam({ name: 'hotelId', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Occupancy rate data',
  })
  @ApiResponse({
    status: 404,
    description: 'Hotel not found',
  })
  async getOccupancyRate(@Param('hotelId') hotelId: string, @CurrentUser() user: CurrentUserData) {
    return this.dashboardService.getOccupancyRate(parseInt(hotelId), user.role, user.hotelId);
  }
}
