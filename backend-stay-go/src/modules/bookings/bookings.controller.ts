import {
  Controller,
  Get,
  Patch,
  Param,
  Query,
  UseGuards,
  Body,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { BookingsService } from './bookings.service';
import { UpdateBookingStatusDto } from './dto/update-booking-status.dto';
import { JwtAuthGuard } from '@config/jwt/jwt-auth.guard';
import { RolesGuard } from '@common/guards/roles.guard';
import { Roles } from '@common/decorators/roles.decorator';
import { CurrentUser } from '@common/decorators/current-user.decorator';
import { UserRole, BookingStatus } from '@prisma/client';

@ApiTags('bookings')
@Controller('bookings')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get()
  @Roles(UserRole.USER, UserRole.HOTEL_ADMIN, UserRole.SUPERUSER)
  @ApiOperation({ summary: 'List bookings' })
  @ApiQuery({ name: 'hotelId', required: false, type: Number })
  @ApiQuery({ name: 'status', required: false, enum: BookingStatus })
  @ApiResponse({
    status: 200,
    description: 'List of bookings',
  })
  async findAll(
    @Query('hotelId') hotelId?: string,
    @Query('status') status?: BookingStatus,
    @CurrentUser() user?: any,
  ) {
    return this.bookingsService.findAll(
      user.role,
      user.id,
      user.hotelId,
      hotelId ? parseInt(hotelId) : undefined,
      status,
    );
  }

  @Get('stats')
  @Roles(UserRole.USER, UserRole.HOTEL_ADMIN, UserRole.SUPERUSER)
  @ApiOperation({ summary: 'Get booking statistics' })
  @ApiQuery({ name: 'hotelId', required: false, type: Number })
  @ApiResponse({
    status: 200,
    description: 'Booking statistics',
  })
  async getStats(
    @Query('hotelId') hotelId?: string,
    @CurrentUser() user?: any,
  ) {
    return this.bookingsService.getStats(
      user.role,
      user.id,
      user.hotelId,
      hotelId ? parseInt(hotelId) : undefined,
    );
  }

  @Get(':id')
  @Roles(UserRole.USER, UserRole.HOTEL_ADMIN, UserRole.SUPERUSER)
  @ApiOperation({ summary: 'Get booking by ID' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Booking details',
  })
  @ApiResponse({
    status: 404,
    description: 'Booking not found',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - cannot access this booking',
  })
  async findOne(@Param('id') id: string, @CurrentUser() user: any) {
    return this.bookingsService.findOne(parseInt(id), user.role, user.id, user.hotelId);
  }

  @Patch(':id/status')
  @Roles(UserRole.HOTEL_ADMIN, UserRole.SUPERUSER)
  @ApiOperation({ summary: 'Update booking status' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Booking status updated',
  })
  @ApiResponse({
    status: 404,
    description: 'Booking not found',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - cannot update this booking or invalid status transition',
  })
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateBookingStatusDto,
    @CurrentUser() user: any,
  ) {
    return this.bookingsService.updateStatus(parseInt(id), dto, user.role, user.hotelId);
  }
}
