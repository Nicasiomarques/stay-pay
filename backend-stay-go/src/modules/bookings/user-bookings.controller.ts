import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '@config/jwt/jwt-auth.guard';
import { CurrentUser } from '@common/decorators/current-user.decorator';
import { HotelScopedUser } from '@common/utils/hotel-access';
import { UserBookingsService } from './user-bookings.service';
import { ListUserBookingsDto } from './dto/list-user-bookings.dto';

@ApiTags('bookings')
@Controller('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class UserBookingsController {
  constructor(private readonly userBookingsService: UserBookingsService) {}

  @Get('bookings')
  @ApiOperation({ summary: "List the logged-in user's own bookings" })
  @ApiResponse({ status: 200, description: '{ bookings: BookingListItemDTO[], meta }' })
  list(@CurrentUser() user: HotelScopedUser, @Query() query: ListUserBookingsDto) {
    return this.userBookingsService.list(user.id, query);
  }
}
