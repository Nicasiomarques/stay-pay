import { BadRequestException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '@config/prisma/prisma.service';
import { MailService } from '@modules/mail/mail.service';
import {
  FORGOT_PASSWORD_MESSAGE,
  PasswordResetService,
  RESET_CODE_MAX_ATTEMPTS,
  generateResetCode,
  hashResetCode,
} from './password-reset.service';

interface TokenRow {
  id: number;
  userId: number;
  codeHash: string;
  expiresAt: Date;
  attempts: number;
  usedAt: Date | null;
  createdAt: Date;
}

type Cond = { lt?: number; gte?: number; gt?: Date };
type Where = Record<string, unknown>;

function matches(row: object, where: Where): boolean {
  return Object.entries(where).every(([key, expected]) => {
    const value = (row as Record<string, unknown>)[key];
    if (expected !== null && typeof expected === 'object' && !(expected instanceof Date)) {
      const c = expected as Cond;
      if (c.lt !== undefined && !((value as number) < c.lt)) return false;
      if (c.gte !== undefined && !((value as number) >= c.gte)) return false;
      if (c.gt !== undefined && !((value as Date).getTime() > c.gt.getTime())) return false;
      return true;
    }
    return value === expected;
  });
}

function setup() {
  const user = { id: 1, email: 'ana@staygo.ao', password: 'old-hash' };
  const tokens: TokenRow[] = [];
  const refreshTokens = [
    { userId: 1, revokedAt: null as Date | null },
    { userId: 1, revokedAt: null as Date | null },
    { userId: 2, revokedAt: null as Date | null },
  ];
  let seq = 0;
  const prisma = {
    user: {
      findUnique: jest.fn(async ({ where }: { where: { email: string } }) =>
        where.email === user.email ? user : null,
      ),
      update: jest.fn(async ({ data }: { data: { password: string } }) =>
        Object.assign(user, data),
      ),
    },
    passwordResetToken: {
      create: jest.fn(async ({ data }: { data: Partial<TokenRow> }) => {
        const row = {
          id: ++seq,
          attempts: 0,
          usedAt: null,
          createdAt: new Date(Date.now() + seq), // strictly increasing
          ...data,
        } as TokenRow;
        tokens.push(row);
        return row;
      }),
      findFirst: jest.fn(async ({ where }: { where: Where }) => {
        const hits = tokens.filter((t) => matches(t, where));
        return hits.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0] ?? null;
      }),
      updateMany: jest.fn(
        async ({ where, data }: { where: Where; data: Record<string, unknown> }) => {
          const hits = tokens.filter((t) => matches(t, where));
          for (const t of hits) {
            for (const [k, v] of Object.entries(data)) {
              if (v && typeof v === 'object' && 'increment' in v) {
                (t as unknown as Record<string, number>)[k] += (
                  v as { increment: number }
                ).increment;
              } else {
                (t as unknown as Record<string, unknown>)[k] = v;
              }
            }
          }
          return { count: hits.length };
        },
      ),
    },
    refreshToken: {
      updateMany: jest.fn(async ({ where, data }: { where: Where; data: { revokedAt: Date } }) => {
        const hits = refreshTokens.filter((t) => matches(t, where));
        hits.forEach((t) => (t.revokedAt = data.revokedAt));
        return { count: hits.length };
      }),
    },
    $transaction: jest.fn(),
  };
  prisma.$transaction.mockImplementation((fn: (tx: typeof prisma) => unknown) => fn(prisma));
  const sent: string[] = [];
  const mail = {
    sendPasswordResetCode: jest.fn(async (_to: string, code: string) => {
      sent.push(code);
    }),
  };
  const service = new PasswordResetService(
    prisma as unknown as PrismaService,
    mail as unknown as MailService,
  );
  return { service, user, tokens, refreshTokens, sent, mail };
}

describe('PasswordResetService', () => {
  beforeAll(() => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';
  });

  it('generates 6-digit numeric codes and keyed hashes', () => {
    for (let i = 0; i < 50; i++) expect(generateResetCode()).toMatch(/^\d{6}$/);
    expect(hashResetCode('123456', 'a')).toBe(hashResetCode('123456', 'a'));
    expect(hashResetCode('123456', 'a')).not.toBe(hashResetCode('123456', 'b'));
    expect(hashResetCode('123456', 'a')).not.toContain('123456');
  });

  it('stores only the hash of the emailed code, valid for 15 minutes', async () => {
    const { service, tokens, sent } = setup();
    await expect(service.requestReset('ana@staygo.ao')).resolves.toEqual({
      message: FORGOT_PASSWORD_MESSAGE,
    });
    expect(sent).toHaveLength(1);
    expect(tokens).toHaveLength(1);
    expect(tokens[0].codeHash).toBe(hashResetCode(sent[0]));
    expect(tokens[0].codeHash).not.toBe(sent[0]);
    const minutes = (tokens[0].expiresAt.getTime() - Date.now()) / 60_000;
    expect(Math.round(minutes)).toBe(15);
  });

  it('answers the same for unknown emails and sends nothing', async () => {
    const { service, tokens, mail } = setup();
    await expect(service.requestReset('nobody@staygo.ao')).resolves.toEqual({
      message: FORGOT_PASSWORD_MESSAGE,
    });
    expect(tokens).toHaveLength(0);
    expect(mail.sendPasswordResetCode).not.toHaveBeenCalled();
  });

  it('invalidates older codes when a new one is requested', async () => {
    const { service, sent } = setup();
    await service.requestReset('ana@staygo.ao');
    await service.requestReset('ana@staygo.ao');
    const [oldCode, newCode] = sent;
    if (oldCode !== newCode) {
      await expect(service.resetPassword('ana@staygo.ao', oldCode, 'NewPass123')).rejects.toThrow(
        BadRequestException,
      );
    }
    await expect(service.resetPassword('ana@staygo.ao', newCode, 'NewPass123')).resolves.toEqual({
      message: expect.any(String),
    });
  });

  it('resets the password, marks the code used and revokes every refresh token of the user', async () => {
    const { service, user, tokens, refreshTokens, sent } = setup();
    await service.requestReset('ana@staygo.ao');
    await service.resetPassword('ana@staygo.ao', sent[0], 'NewPass123');

    expect(await bcrypt.compare('NewPass123', user.password)).toBe(true);
    expect(tokens[0].usedAt).toBeInstanceOf(Date);
    expect(refreshTokens.filter((t) => t.userId === 1).every((t) => t.revokedAt)).toBe(true);
    expect(refreshTokens.find((t) => t.userId === 2)?.revokedAt).toBeNull();
    // A used code cannot be replayed.
    await expect(service.resetPassword('ana@staygo.ao', sent[0], 'Other1234')).rejects.toThrow(
      BadRequestException,
    );
  });

  it('rejects expired codes', async () => {
    const { service, tokens, sent } = setup();
    await service.requestReset('ana@staygo.ao');
    tokens[0].expiresAt = new Date(Date.now() - 1000);
    await expect(service.resetPassword('ana@staygo.ao', sent[0], 'NewPass123')).rejects.toThrow(
      BadRequestException,
    );
  });

  it('burns the code after 5 wrong attempts (even the right code then fails)', async () => {
    const { service, tokens, sent } = setup();
    await service.requestReset('ana@staygo.ao');
    const wrong = sent[0] === '000000' ? '111111' : '000000';
    for (let i = 0; i < RESET_CODE_MAX_ATTEMPTS; i++) {
      await expect(service.resetPassword('ana@staygo.ao', wrong, 'NewPass123')).rejects.toThrow(
        BadRequestException,
      );
    }
    expect(tokens[0].attempts).toBe(RESET_CODE_MAX_ATTEMPTS);
    expect(tokens[0].usedAt).toBeInstanceOf(Date);
    await expect(service.resetPassword('ana@staygo.ao', sent[0], 'NewPass123')).rejects.toThrow(
      BadRequestException,
    );
  });

  it('accepts the right code on the 5th attempt', async () => {
    const { service, sent } = setup();
    await service.requestReset('ana@staygo.ao');
    const wrong = sent[0] === '000000' ? '111111' : '000000';
    for (let i = 0; i < RESET_CODE_MAX_ATTEMPTS - 1; i++) {
      await expect(service.resetPassword('ana@staygo.ao', wrong, 'x')).rejects.toThrow();
    }
    await expect(service.resetPassword('ana@staygo.ao', sent[0], 'NewPass123')).resolves.toEqual({
      message: expect.any(String),
    });
  });

  it('rejects unknown emails', async () => {
    const { service } = setup();
    await expect(service.resetPassword('x@y.ao', '123456', 'NewPass123')).rejects.toThrow(
      BadRequestException,
    );
  });
});
