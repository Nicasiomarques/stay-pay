import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { BookingStatus, UserRole } from '@generated/prisma/client';
import { JwtAuthGuard } from '@config/jwt/jwt-auth.guard';
import { RolesGuard } from '@common/guards/roles.guard';
import { Roles } from '@common/decorators/roles.decorator';
import { CurrentUser } from '@common/decorators/current-user.decorator';
import { HotelScopedUser } from '@common/utils/hotel-access';
import { BookingsService } from './bookings.service';
import { BookingCreationService } from './booking-creation.service';
import { UpdateBookingStatusDto } from './dto/update-booking-status.dto';
import { CreateBookingDto } from './dto/create-booking.dto';
import { CancelBookingDto } from './dto/cancel-booking.dto';

const optionalInt = (value?: string) => {
  const parsed = value ? parseInt(value, 10) : NaN;
  return Number.isNaN(parsed) ? undefined : parsed;
};

@ApiTags('bookings')
@Controller('bookings')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('JWT-auth')
export class BookingsController {
  constructor(
    private readonly bookingsService: BookingsService,
    private readonly creationService: BookingCreationService,
  ) {}

  @Post()
  @Roles(UserRole.USER, UserRole.HOTEL_ADMIN, UserRole.SUPERUSER)
  @ApiOperation({ summary: 'Create a booking (price calculated on the server)' })
  @ApiResponse({ status: 201, description: '{ booking: BookingDTO, message }' })
  @ApiResponse({ status: 400, description: 'Invalid dates, guests or room' })
  @ApiResponse({ status: 409, description: 'Quarto indisponível para as datas escolhidas' })
  create(@Body() dto: CreateBookingDto, @CurrentUser() user: HotelScopedUser) {
    return this.creationService.create(user.id, dto);
  }

  @Get()
  @Roles(UserRole.USER, UserRole.HOTEL_ADMIN, UserRole.SUPERUSER)
  @ApiOperation({ summary: 'List bookings (dashboard)' })
  @ApiQuery({ name: 'hotelId', required: false, type: Number })
  @ApiQuery({ name: 'status', required: false, enum: BookingStatus })
  findAll(
    @CurrentUser() user: HotelScopedUser,
    @Query('hotelId') hotelId?: string,
    @Query('status') status?: BookingStatus,
  ) {
    const validStatus =
      status && Object.values(BookingStatus).includes(status) ? status : undefined;
    return this.bookingsService.findAll(user, optionalInt(hotelId), validStatus);
  }

  @Get('stats')
  @Roles(UserRole.USER, UserRole.HOTEL_ADMIN, UserRole.SUPERUSER)
  @ApiOperation({ summary: 'Get booking statistics' })
  @ApiQuery({ name: 'hotelId', required: false, type: Number })
  getStats(@CurrentUser() user: HotelScopedUser, @Query('hotelId') hotelId?: string) {
    return this.bookingsService.getStats(user, optionalInt(hotelId));
  }

  @Get(':id')
  @Roles(UserRole.USER, UserRole.HOTEL_ADMIN, UserRole.SUPERUSER)
  @ApiOperation({ summary: 'Get booking by ID' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: '{ booking: BookingDTO }' })
  @ApiResponse({ status: 403, description: 'Not the owner nor an admin of the hotel' })
  @ApiResponse({ status: 404, description: 'Reserva não encontrada' })
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: HotelScopedUser) {
    return this.bookingsService.findOne(id, user);
  }

  @Patch(':id/cancel')
  @Roles(UserRole.USER, UserRole.HOTEL_ADMIN, UserRole.SUPERUSER)
  @ApiOperation({ summary: 'Cancel a booking (refunds paid bookings)' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 200, description: '{ booking: BookingDTO, message }' })
  @ApiResponse({ status: 400, description: 'Esta reserva já não pode ser cancelada' })
  cancel(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CancelBookingDto,
    @CurrentUser() user: HotelScopedUser,
  ) {
    return this.bookingsService.cancel(id, user, dto?.reason);
  }

  @Patch(':id/status')
  @Roles(UserRole.HOTEL_ADMIN, UserRole.SUPERUSER)
  @ApiOperation({ summary: 'Update booking status (hotel admin / superuser)' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 400, description: 'Invalid status transition' })
  @ApiResponse({ status: 403, description: 'Só pode gerir o seu próprio hotel' })
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBookingStatusDto,
    @CurrentUser() user: HotelScopedUser,
  ) {
    return this.bookingsService.updateStatus(id, dto, user);
  }
}
