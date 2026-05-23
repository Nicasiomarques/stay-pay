import { Module } from '@nestjs/common';
import { JwtModule as NestJwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { PrismaModule } from '@config/prisma/prisma.module';
import { JwtModule } from '@config/jwt/jwt.module';
import { UsersModule } from '@modules/users/users.module';

@Module({
  imports: [
    PrismaModule,
    PassportModule,
    NestJwtModule.register({
      secret: process.env.JWT_SECRET || 'staygo-secret-key-development',
      signOptions: {
        expiresIn: '15m',
      },
    }),
    JwtModule,
    UsersModule,
  ],
  controllers: [AuthController],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}
