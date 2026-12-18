import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserRole } from '@generated/prisma/client';
import { PrismaService } from '@config/prisma/prisma.service';
import { UsersService } from '@modules/users/users.service';
import { AuthService } from './auth.service';
import { hashToken } from './utils/token.utils';

const user = {
  id: 1,
  email: 'ana@staygo.ao',
  name: 'Ana',
  role: UserRole.USER,
  hotelId: null,
};

interface Row {
  id: number;
  userId: number;
  tokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
  replacedById: number | null;
}

type NewRow = Pick<Row, 'userId' | 'tokenHash' | 'expiresAt'> & Partial<Row>;

type PrismaMock = {
  refreshToken: Record<'create' | 'findUnique' | 'update' | 'updateMany', jest.Mock>;
  $transaction: jest.Mock;
};

/** Minimal in-memory stand-in for prisma.refreshToken. */
function createPrismaMock() {
  const rows: Row[] = [];
  const matches = (r: Row, where: Partial<Row>) =>
    (Object.entries(where) as [keyof Row, unknown][]).every(([k, v]) => r[k] === v);
  const refreshToken = {
    create: jest.fn(async ({ data }: { data: NewRow }) => {
      const row: Row = { id: rows.length + 1, revokedAt: null, replacedById: null, ...data };
      rows.push(row);
      return row;
    }),
    findUnique: jest.fn(
      async ({ where }: { where: Partial<Row> }) => rows.find((r) => matches(r, where)) ?? null,
    ),
    update: jest.fn(async ({ where, data }: { where: { id: number }; data: Partial<Row> }) => {
      const row = rows.find((r) => r.id === where.id)!;
      return Object.assign(row, data);
    }),
    updateMany: jest.fn(async ({ where, data }: { where: Partial<Row>; data: Partial<Row> }) => {
      const hits = rows.filter((r) => matches(r, where));
      hits.forEach((r) => Object.assign(r, data));
      return { count: hits.length };
    }),
  };
  const prisma = { refreshToken } as PrismaMock;
  prisma.$transaction = jest.fn((fn: (tx: PrismaMock) => unknown) => fn(prisma));
  return { prisma, rows };
}

describe('AuthService', () => {
  const jwt = new JwtService({ secret: 'test-secret' });
  let usersService: jest.Mocked<
    Pick<UsersService, 'findByEmail' | 'validatePassword' | 'findById' | 'create'>
  >;
  let prisma: PrismaMock;
  let rows: Row[];
  let service: AuthService;

  beforeEach(() => {
    ({ prisma, rows } = createPrismaMock());
    usersService = {
      findByEmail: jest.fn().mockResolvedValue({ ...user, password: 'hash' }),
      validatePassword: jest.fn().mockResolvedValue(true),
      findById: jest.fn().mockResolvedValue(user),
      create: jest.fn().mockResolvedValue(user),
    };
    service = new AuthService(
      usersService as unknown as UsersService,
      jwt,
      prisma as unknown as PrismaService,
    );
  });

  describe('login', () => {
    it('returns user without password, an access token and a stored hashed refresh token', async () => {
      const res = await service.login({ email: user.email, password: 'Secret123' });

      expect(res.user).not.toHaveProperty('password');
      expect(jwt.verify(res.token)).toMatchObject({ sub: 1, type: 'access' });
      expect(new Date(res.expiresAt).getTime()).toBeGreaterThan(Date.now());
      expect(res.refreshToken.split('.')).toHaveLength(1); // opaque, not a JWT
      expect(rows).toHaveLength(1);
      expect(rows[0].tokenHash).toBe(hashToken(res.refreshToken));
      expect(rows[0].tokenHash).not.toBe(res.refreshToken);
      const days = (rows[0].expiresAt.getTime() - Date.now()) / 86_400_000;
      expect(Math.round(days)).toBe(30);
    });

    it('rejects a wrong password', async () => {
      usersService.validatePassword.mockResolvedValue(false);
      await expect(service.login({ email: user.email, password: 'x' })).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('rejects an unknown email', async () => {
      usersService.findByEmail.mockResolvedValue(null);
      await expect(service.login({ email: 'no@x.ao', password: 'x' })).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });

  describe('refreshToken', () => {
    it('rotates: revokes the old token, links it to the new one', async () => {
      const { refreshToken } = await service.login({ email: user.email, password: 'p' });
      const res = await service.refreshToken({ refreshToken });

      expect(res.refreshToken).not.toBe(refreshToken);
      expect(res.user).toEqual(user);
      expect(rows[0].revokedAt).toBeInstanceOf(Date);
      expect(rows[0].replacedById).toBe(rows[1].id);
      expect(rows[1].revokedAt).toBeNull();
    });

    it('detects reuse of a rotated token and revokes every token of the user', async () => {
      const { refreshToken } = await service.login({ email: user.email, password: 'p' });
      const rotated = await service.refreshToken({ refreshToken });

      await expect(service.refreshToken({ refreshToken })).rejects.toThrow(UnauthorizedException);
      expect(rows.every((r) => r.revokedAt)).toBe(true);
      await expect(service.refreshToken({ refreshToken: rotated.refreshToken })).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('rejects unknown and expired tokens', async () => {
      await expect(service.refreshToken({ refreshToken: 'nope' })).rejects.toThrow(
        UnauthorizedException,
      );

      const { refreshToken } = await service.login({ email: user.email, password: 'p' });
      rows[0].expiresAt = new Date(Date.now() - 1000);
      await expect(service.refreshToken({ refreshToken })).rejects.toThrow(UnauthorizedException);
    });

    it('rejects when the user no longer exists', async () => {
      const { refreshToken } = await service.login({ email: user.email, password: 'p' });
      usersService.findById.mockRejectedValue(new Error('not found'));
      await expect(service.refreshToken({ refreshToken })).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('logout', () => {
    it('revokes only the given refresh token', async () => {
      const a = await service.login({ email: user.email, password: 'p' });
      await service.login({ email: user.email, password: 'p' });

      await service.logout(user.id, a.refreshToken);

      expect(rows[0].revokedAt).toBeInstanceOf(Date);
      expect(rows[1].revokedAt).toBeNull();
      await expect(service.refreshToken({ refreshToken: a.refreshToken })).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('revokes all tokens of the user when none is given', async () => {
      await service.login({ email: user.email, password: 'p' });
      await service.login({ email: user.email, password: 'p' });

      await service.logout(user.id);

      expect(rows.every((r) => r.revokedAt)).toBe(true);
    });
  });
});
