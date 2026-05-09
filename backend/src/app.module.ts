import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from '@config/prisma/prisma.module';
import { CacheModule } from '@config/cache/cache.module';
import { HealthModule } from '@modules/health/health.module';
import { HotelsModule } from '@modules/hotels/hotels.module';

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
    HealthModule,
    HotelsModule,
  ],
})
export class AppModule {}
