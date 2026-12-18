import { Module } from '@nestjs/common';
import { JwtModule as NestJwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { PasswordResetService } from './password-reset.service';
import { MailModule } from '@modules/mail/mail.module';
import { PrismaModule } from '@config/prisma/prisma.module';
import { JwtModule } from '@config/jwt/jwt.module';
import { UsersModule } from '@modules/users/users.module';
import { getJwtSecret } from '@config/jwt/jwt-secret';
import { ACCESS_TOKEN_TTL_SECONDS } from './utils/token.utils';

@Module({
  imports: [
    PrismaModule,
    PassportModule,
    // Factory runs after ConfigModule has loaded .env (a static register() would not).
    NestJwtModule.registerAsync({
      useFactory: () => ({
        secret: getJwtSecret(),
        signOptions: { expiresIn: ACCESS_TOKEN_TTL_SECONDS },
      }),
    }),
    JwtModule,
    UsersModule,
    MailModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, PasswordResetService],
  exports: [AuthService],
})
export class AuthModule {}
