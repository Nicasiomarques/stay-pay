import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from '@config/prisma/prisma.module';
import { CacheModule } from '@config/cache/cache.module';
import { JwtModule } from '@config/jwt/jwt.module';
import { HealthModule } from '@modules/health/health.module';
import { HotelsModule } from '@modules/hotels/hotels.module';
import { ReviewsModule } from '@modules/reviews/reviews.module';
import { AuthModule } from '@modules/auth/auth.module';
import { UsersModule } from '@modules/users/users.module';
import { FavoritesModule } from '@modules/favorites/favorites.module';
import { OffersModule } from '@modules/offers/offers.module';
import { AdminModule } from '@modules/admin/admin.module';
import { DashboardModule } from '@modules/dashboard/dashboard.module';
import { StaffModule } from '@modules/staff/staff.module';
import { BookingsModule } from '@modules/bookings/bookings.module';
import { RoomsModule } from '@modules/rooms/rooms.module';
import { ProductServicesModule } from '@modules/product-services/product-services.module';
import { PaymentsModule } from '@modules/payments/payments.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    // Global 100 req/min per IP; auth endpoints are stricter (see AuthController). /auth/refresh tracks
    // `default` per refresh token; `ipCeiling` (300/min/IP) still caps floods of random tokens from one IP.
    ThrottlerModule.forRoot({
      throttlers: [
        { name: 'default', ttl: 60_000, limit: 100 },
        { name: 'ipCeiling', ttl: 60_000, limit: 300 },
      ],
      skipIf: () => process.env.NODE_ENV === 'test',
    }),
    PrismaModule,
    CacheModule,
    JwtModule,
    HealthModule,
    HotelsModule,
    AuthModule,
    UsersModule,
    ReviewsModule,
    FavoritesModule,
    OffersModule,
    AdminModule,
    DashboardModule,
    StaffModule,
    BookingsModule,
    RoomsModule,
    ProductServicesModule,
    PaymentsModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
