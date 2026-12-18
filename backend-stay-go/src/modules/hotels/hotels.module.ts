import { Module } from '@nestjs/common';
import { HotelsController } from './hotels.controller';
import { HotelsService } from './hotels.service';
import { PrismaModule } from '@config/prisma/prisma.module';
import { CacheModule } from '@config/cache/cache.module';

@Module({
  imports: [PrismaModule, CacheModule],
  controllers: [HotelsController],
  providers: [HotelsService],
  exports: [HotelsService],
})
export class HotelsModule {}
