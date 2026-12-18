import { Module } from '@nestjs/common';
import { FavoritesController } from './favorites.controller';
import { FavoritesService } from './favorites.service';
import { PrismaModule } from '@config/prisma/prisma.module';
import { CacheModule } from '@config/cache/cache.module';
import { JwtModule } from '@config/jwt/jwt.module';

@Module({
  imports: [PrismaModule, CacheModule, JwtModule],
  controllers: [FavoritesController],
  providers: [FavoritesService],
  exports: [FavoritesService],
})
export class FavoritesModule {}
