import { Module } from '@nestjs/common';
import { ReviewsController } from './reviews.controller';
import { ReviewsService } from './reviews.service';
import { PrismaModule } from '@config/prisma/prisma.module';
import { CacheModule } from '@config/cache/cache.module';
import { JwtModule } from '@config/jwt/jwt.module';

@Module({
  imports: [PrismaModule, CacheModule, JwtModule],
  controllers: [ReviewsController],
  providers: [ReviewsService],
  exports: [ReviewsService],
})
export class ReviewsModule {}
