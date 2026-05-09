import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from '@config/prisma/prisma.module';
import { CacheModule } from '@config/cache/cache.module';
import { JwtModule } from '@config/jwt/jwt.module';
import { HealthModule } from '@modules/health/health.module';
import { HotelsModule } from '@modules/hotels/hotels.module';
import { ReviewsModule } from '@modules/reviews/reviews.module';
import { FavoritesModule } from '@modules/favorites/favorites.module';
import { OffersModule } from '@modules/offers/offers.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000, // 60 seconds
        limit: 100, // 100 requests per minute
        skipIf: () => process.env.NODE_ENV === 'development', // Skip only in development
      },
    ]),
    PrismaModule,
    CacheModule,
    JwtModule,
    HealthModule,
    HotelsModule,
    ReviewsModule,
    FavoritesModule,
    OffersModule,
  ],
})
export class AppModule {}
