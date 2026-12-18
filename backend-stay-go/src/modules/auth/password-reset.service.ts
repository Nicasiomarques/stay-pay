import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { createHmac, randomInt, timingSafeEqual } from 'crypto';
import { PrismaService } from '@config/prisma/prisma.service';
import { getJwtSecret } from '@config/jwt/jwt-secret';
import { MailService } from '@modules/mail/mail.service';

export const RESET_CODE_TTL_MINUTES = 15;
export const RESET_CODE_MAX_ATTEMPTS = 5;
export const FORGOT_PASSWORD_MESSAGE =
  'Se o email existir, enviámos um código para redefinir a palavra-passe';
export const RESET_PASSWORD_MESSAGE = 'Palavra-passe redefinida com sucesso';
export const INVALID_RESET_CODE = 'Código inválido ou expirado';

/** 6-digit numeric code, uniformly random (leading zeros kept). */
export function generateResetCode(): string {
  return randomInt(0, 1_000_000).toString().padStart(6, '0');
}

/**
 * HMAC-SHA256 keyed with the server secret: a 6-digit code has only 10^6 values, so a plain hash
 * would be reversed instantly by anyone who reads the table.
 */
export function hashResetCode(code: string, secret: string = getJwtSecret()): string {
  return createHmac('sha256', secret).update(code).digest('hex');
}

function sameHash(a: string, b: string): boolean {
  const left = Buffer.from(a, 'hex');
  const right = Buffer.from(b, 'hex');
  return left.length === right.length && timingSafeEqual(left, right);
}

@Injectable()
export class PasswordResetService {
  private readonly logger = new Logger(PasswordResetService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
  ) {}

  /** Always resolves with the same message, whether or not the email is registered. */
  async requestReset(email: string): Promise<{ message: string }> {
    const user = await this.prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true },
    });
    if (!user) return { message: FORGOT_PASSWORD_MESSAGE };

    const code = generateResetCode();
    const now = new Date();
    await this.prisma.$transaction(async (tx) => {
      // Only the newest code is valid: burn every older unused one.
      await tx.passwordResetToken.updateMany({
        where: { userId: user.id, usedAt: null },
        data: { usedAt: now },
      });
      await tx.passwordResetToken.create({
        data: {
          userId: user.id,
          codeHash: hashResetCode(code),
          expiresAt: new Date(now.getTime() + RESET_CODE_TTL_MINUTES * 60_000),
        },
      });
    });

    try {
      await this.mail.sendPasswordResetCode(user.email, code, RESET_CODE_TTL_MINUTES);
    } catch (error) {
      // Same response either way (no enumeration); the failure is visible in the logs.
      this.logger.error(`Password reset email to user ${user.id} failed`, error as Error);
    }
    return { message: FORGOT_PASSWORD_MESSAGE };
  }

  /**
   * Checks the newest unused code of the user. Each check counts as an attempt (counted before the
   * comparison, so parallel guesses cannot exceed the limit); after 5 wrong attempts the code is burned.
   * On success: new password, code marked used, every refresh token of the user revoked.
   */
  async resetPassword(email: string, code: string, newPassword: string) {
    const user = await this.prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (!user) throw new BadRequestException(INVALID_RESET_CODE);

    const now = new Date();
    const token = await this.prisma.passwordResetToken.findFirst({
      where: { userId: user.id, usedAt: null, expiresAt: { gt: now } },
      orderBy: { createdAt: 'desc' },
    });
    if (!token) throw new BadRequestException(INVALID_RESET_CODE);

    const counted = await this.prisma.passwordResetToken.updateMany({
      where: { id: token.id, usedAt: null, attempts: { lt: RESET_CODE_MAX_ATTEMPTS } },
      data: { attempts: { increment: 1 } },
    });
    if (counted.count === 0) throw new BadRequestException(INVALID_RESET_CODE);

    if (!sameHash(hashResetCode(code), token.codeHash)) {
      await this.prisma.passwordResetToken.updateMany({
        where: { id: token.id, usedAt: null, attempts: { gte: RESET_CODE_MAX_ATTEMPTS } },
        data: { usedAt: now },
      });
      throw new BadRequestException(INVALID_RESET_CODE);
    }

    const passwordHash = await import('bcrypt').then((bcrypt) => bcrypt.hash(newPassword, 10));
    await this.prisma.$transaction(async (tx) => {
      const used = await tx.passwordResetToken.updateMany({
        where: { id: token.id, usedAt: null },
        data: { usedAt: now },
      });
      if (used.count === 0) throw new BadRequestException(INVALID_RESET_CODE);
      await tx.user.update({ where: { id: user.id }, data: { password: passwordHash } });
      await tx.refreshToken.updateMany({
        where: { userId: user.id, revokedAt: null },
        data: { revokedAt: now },
      });
    });
    this.logger.log(`Password reset for user ${user.id}; all sessions revoked`);
    return { message: RESET_PASSWORD_MESSAGE };
  }
}
