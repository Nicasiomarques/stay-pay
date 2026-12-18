import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UserRole } from '@generated/prisma/client';
import { PrismaService } from '@config/prisma/prisma.service';
import { getJwtSecret } from './jwt-secret';
import { accessTokenFromCookie } from './auth-cookies';

export const ACCESS_TOKEN_TYPE = 'access';

export interface JwtPayload {
  sub: number;
  type: typeof ACCESS_TOKEN_TYPE;
  role?: UserRole;
  hotelId?: number | null;
  iat?: number;
  exp?: number;
}

export interface AuthenticatedUser {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  hotelId: number | null;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly prisma: PrismaService) {
    super({
      // Bearer header (mobile, scripts) first, then the HttpOnly cookie of dashboard requests.
      jwtFromRequest: ExtractJwt.fromExtractors([
        ExtractJwt.fromAuthHeaderAsBearerToken(),
        accessTokenFromCookie,
      ]),
      ignoreExpiration: false,
      secretOrKey: getJwtSecret(),
    });
  }

  /** Role and hotelId always come from the database, never from the token. */
  async validate(payload: JwtPayload): Promise<AuthenticatedUser> {
    if (!payload?.sub || payload.type !== ACCESS_TOKEN_TYPE) {
      throw new UnauthorizedException('Token inválido');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, name: true, role: true, hotelId: true },
    });

    if (!user) {
      throw new UnauthorizedException('Token inválido');
    }

    return user;
  }
}
