import { UnauthorizedException } from '@nestjs/common';
import { UserRole } from '@generated/prisma/client';
import { PrismaService } from '@config/prisma/prisma.service';
import { JwtPayload, JwtStrategy } from './jwt.strategy';
import { EXAMPLE_JWT_SECRET, getJwtSecret } from './jwt-secret';

describe('JwtStrategy', () => {
  const dbUser = { id: 5, email: 'a@b.ao', name: 'A', role: UserRole.HOTEL_ADMIN, hotelId: 2 };
  const prisma = { user: { findUnique: jest.fn() } };
  let strategy: JwtStrategy;

  beforeAll(() => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';
    strategy = new JwtStrategy(prisma as unknown as PrismaService);
  });

  it('loads role and hotelId from the database, not from the token', async () => {
    prisma.user.findUnique.mockResolvedValue(dbUser);
    const result = await strategy.validate({ sub: 5, type: 'access', role: UserRole.SUPERUSER });
    expect(result).toEqual(dbUser);
  });

  it('rejects tokens that are not access tokens', async () => {
    await expect(strategy.validate({ sub: 5 } as JwtPayload)).rejects.toThrow(
      UnauthorizedException,
    );
    await expect(
      strategy.validate({ sub: 5, type: 'refresh' } as unknown as JwtPayload),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('rejects tokens of users that no longer exist', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    await expect(strategy.validate({ sub: 99, type: 'access' })).rejects.toThrow(
      UnauthorizedException,
    );
  });
});

describe('getJwtSecret', () => {
  it('throws when missing', () => {
    expect(() => getJwtSecret({} as NodeJS.ProcessEnv)).toThrow();
  });

  it('throws on the example secret in production only', () => {
    const env = { JWT_SECRET: EXAMPLE_JWT_SECRET } as NodeJS.ProcessEnv;
    expect(() => getJwtSecret({ ...env, NODE_ENV: 'production' })).toThrow();
    expect(getJwtSecret({ ...env, NODE_ENV: 'development' })).toBe(EXAMPLE_JWT_SECRET);
  });
});
