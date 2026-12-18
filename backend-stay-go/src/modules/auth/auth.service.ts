import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Prisma } from '@generated/prisma/client';
import { PrismaService } from '@config/prisma/prisma.service';
import { ACCESS_TOKEN_TYPE, JwtPayload } from '@config/jwt/jwt.strategy';
import { UsersService } from '@modules/users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { RefreshDto } from './dto/refresh.dto';
import {
  ACCESS_TOKEN_TTL_SECONDS,
  REFRESH_TOKEN_TTL_MS,
  generateRefreshToken,
  hashToken,
} from './utils/token.utils';

const INVALID_REFRESH = 'Refresh token inválido ou expirado';
/** bcrypt hash (cost 10) of a random string nobody knows; used to equalise login timing. */
const DUMMY_BCRYPT_HASH = '$2b$10$1b8PZ4PamiJSk4mZygMz1uUYIUiVap72JbW8vdFDa9Os/j05m2ZmG';

interface TokenSubject {
  id: number;
  role: JwtPayload['role'];
  hotelId: number | null;
}

export interface AuthTokens {
  token: string;
  refreshToken: string;
  expiresAt: string;
}

type Db = PrismaService | Prisma.TransactionClient;

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async register(dto: RegisterDto) {
    const user = await this.usersService.create(dto);
    return { user, ...(await this.issueTokens(user)) };
  }

  async login(dto: LoginDto) {
    const found = await this.usersService.findByEmail(dto.email);
    // Always run bcrypt (against a dummy hash for unknown emails) so response time does not
    // reveal whether an email is registered.
    const valid = await this.usersService.validatePassword(
      dto.password,
      found?.password ?? DUMMY_BCRYPT_HASH,
    );

    if (!found || !valid) {
      throw new UnauthorizedException('Email ou senha incorretos');
    }

    const user = await this.usersService.findById(found.id);
    return { user, ...(await this.issueTokens(user)) };
  }

  /**
   * Rotates a refresh token. Presenting a revoked token is treated as theft:
   * every refresh token of that user is revoked (reuse detection).
   */
  async refreshToken(dto: RefreshDto) {
    const stored = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: hashToken(dto.refreshToken) },
    });

    if (!stored) {
      throw new UnauthorizedException(INVALID_REFRESH);
    }
    if (stored.revokedAt) {
      await this.revokeAllForUser(stored.userId);
      throw new UnauthorizedException(INVALID_REFRESH);
    }
    if (stored.expiresAt.getTime() <= Date.now()) {
      throw new UnauthorizedException(INVALID_REFRESH);
    }

    const user = await this.usersService.findById(stored.userId).catch(() => null);
    if (!user) {
      throw new UnauthorizedException(INVALID_REFRESH);
    }

    const refreshToken = await this.prisma.$transaction(async (tx) => {
      // Conditional update: only one concurrent request can win the rotation.
      const { count } = await tx.refreshToken.updateMany({
        where: { id: stored.id, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      if (count === 0) return null;

      const next = await this.createRefreshToken(tx, user.id);
      await tx.refreshToken.update({
        where: { id: stored.id },
        data: { replacedById: next.id },
      });
      return next.token;
    });

    if (!refreshToken) {
      await this.revokeAllForUser(stored.userId);
      throw new UnauthorizedException(INVALID_REFRESH);
    }

    return { user, ...this.signAccessToken(user), refreshToken };
  }

  async getUserProfile(userId: number) {
    return this.usersService.findById(userId);
  }

  /**
   * Revokes the given refresh token (possession of it is enough, so this works after the access
   * token expired), or every token of the authenticated user when omitted.
   */
  async logout(userId: number | null, refreshToken?: string): Promise<void> {
    if (!refreshToken && userId === null) {
      throw new UnauthorizedException('Sessão inválida');
    }
    await this.prisma.refreshToken.updateMany({
      where: {
        revokedAt: null,
        ...(userId !== null && { userId }),
        ...(refreshToken && { tokenHash: hashToken(refreshToken) }),
      },
      data: { revokedAt: new Date() },
    });
  }

  async forgotPassword(_email: string): Promise<{ message: string }> {
    // Sending reset emails needs an email provider (not configured yet).
    // Same message whether or not the email exists, to avoid user enumeration.
    return {
      message: 'Se o email existir, você receberá instruções para redefinir sua senha',
    };
  }

  async resetPassword(_resetToken: string, _newPassword: string): Promise<{ message: string }> {
    // Not implemented until reset tokens and email delivery exist.
    throw new UnauthorizedException('Token de recuperação inválido ou expirado');
  }

  private async revokeAllForUser(userId: number): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  private async issueTokens(user: TokenSubject): Promise<AuthTokens> {
    const refresh = await this.createRefreshToken(this.prisma, user.id);
    return { ...this.signAccessToken(user), refreshToken: refresh.token };
  }

  private signAccessToken(user: TokenSubject): Omit<AuthTokens, 'refreshToken'> {
    const payload: JwtPayload = {
      sub: user.id,
      type: ACCESS_TOKEN_TYPE,
      role: user.role,
      hotelId: user.hotelId,
    };
    const token = this.jwtService.sign(payload, { expiresIn: ACCESS_TOKEN_TTL_SECONDS });
    const expiresAt = new Date(Date.now() + ACCESS_TOKEN_TTL_SECONDS * 1000).toISOString();
    return { token, expiresAt };
  }

  private async createRefreshToken(db: Db, userId: number) {
    const token = generateRefreshToken();
    const row = await db.refreshToken.create({
      data: {
        userId,
        tokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
      },
    });
    return { id: row.id, token };
  }
}
