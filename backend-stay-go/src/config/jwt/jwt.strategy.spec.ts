import { UnauthorizedException } from '@nestjs/common';
import { UserRole } from '@generated/prisma/client';
import { PrismaService } from '@config/prisma/prisma.service';
import { JwtPayload, JwtStrategy } from './jwt.strategy';
import { EXAMPLE_JWT_SECRET, getJwtSecret } from './jwt-secret';
import { ACCESS_TOKEN_COOKIE, accessTokenFromCookie, authCookieOptions } from './auth-cookies';

type ExtractorStrategy = { _jwtFromRequest: (req: unknown) => string | null };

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

describe('JwtStrategy token extraction', () => {
  const prisma = { user: { findUnique: jest.fn() } };
  let extract: (req: unknown) => string | null;

  beforeAll(() => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';
    const strategy = new JwtStrategy(prisma as unknown as PrismaService);
    extract = (strategy as unknown as ExtractorStrategy)._jwtFromRequest;
  });

  it('reads the Bearer header (mobile)', () => {
    expect(extract({ headers: { authorization: 'Bearer abc' } })).toBe('abc');
  });

  it('reads the access token cookie only with X-Client: dashboard (CSRF)', () => {
    const cookies = { [ACCESS_TOKEN_COOKIE]: 'from-cookie' };
    expect(extract({ headers: { 'x-client': 'dashboard' }, cookies })).toBe('from-cookie');
    expect(extract({ headers: {}, cookies })).toBeNull();
    expect(extract({ headers: { 'x-client': 'mobile' }, cookies })).toBeNull();
  });

  it('prefers the Bearer header over the cookie', () => {
    const req = {
      headers: { authorization: 'Bearer header', 'x-client': 'dashboard' },
      cookies: { [ACCESS_TOKEN_COOKIE]: 'cookie' },
    };
    expect(extract(req)).toBe('header');
  });

  it('ignores empty cookies', () => {
    expect(
      accessTokenFromCookie({ headers: { 'x-client': 'dashboard' }, cookies: { staygo_at: '' } }),
    ).toBeNull();
  });
});

describe('authCookieOptions', () => {
  const env = process.env.NODE_ENV;
  afterEach(() => {
    process.env.NODE_ENV = env;
  });

  it('is HttpOnly, SameSite=Strict, Path=/ and Secure in production (not on localhost)', () => {
    process.env.NODE_ENV = 'production';
    expect(authCookieOptions({ hostname: 'api.staygo.ao' }, 1000)).toEqual({
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      path: '/',
      maxAge: 1000,
    });
    expect(authCookieOptions({ hostname: 'localhost' }).secure).toBe(false);
    process.env.NODE_ENV = 'development';
    expect(authCookieOptions({ hostname: 'api.staygo.ao' }).secure).toBe(false);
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
