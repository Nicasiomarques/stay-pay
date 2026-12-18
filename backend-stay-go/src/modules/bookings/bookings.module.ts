import { Module } from '@nestjs/common';
import { PrismaModule } from '@config/prisma/prisma.module';
import { PaymentsModule } from '@modules/payments/payments.module';
import { BookingsService } from './bookings.service';
import { BookingCreationService } from './booking-creation.service';
import { UserBookingsService } from './user-bookings.service';
import { BookingExpiryService } from './booking-expiry.service';
import { BookingsController } from './bookings.controller';
import { UserBookingsController } from './user-bookings.controller';

@Module({
  imports: [PrismaModule, PaymentsModule],
  controllers: [BookingsController, UserBookingsController],
  providers: [BookingsService, BookingCreationService, UserBookingsService, BookingExpiryService],
  exports: [BookingsService],
})
export class BookingsModule {}
