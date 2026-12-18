import { Module } from '@nestjs/common';
import { OffersController } from './offers.controller';
import { OffersService } from './offers.service';
import { PrismaModule } from '@config/prisma/prisma.module';
import { CacheModule } from '@config/cache/cache.module';

@Module({
  imports: [PrismaModule, CacheModule],
  controllers: [OffersController],
  providers: [OffersService],
  exports: [OffersService],
})
export class OffersModule {}
