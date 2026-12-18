import { REFRESH_TOKEN_COOKIE } from '@config/jwt/auth-cookies';
import { hashToken } from './token.utils';
import { refreshTokenTracker } from './refresh-throttle';

describe('refreshTokenTracker', () => {
  it('tracks by the hash of the body refresh token', () => {
    expect(refreshTokenTracker({ headers: {}, body: { refreshToken: 'abc' }, ip: '1.2.3.4' })).toBe(
      `rt:${hashToken('abc')}`,
    );
  });

  it('uses the dashboard cookie when the body has none', () => {
    const req = {
      headers: { 'x-client': 'dashboard' },
      cookies: { [REFRESH_TOKEN_COOKIE]: 'cookie-token' },
      body: {},
      ip: '1.2.3.4',
    };
    expect(refreshTokenTracker(req)).toBe(`rt:${hashToken('cookie-token')}`);
  });

  it('falls back to the IP without a token (cookie ignored without X-Client)', () => {
    const req = { headers: {}, cookies: { [REFRESH_TOKEN_COOKIE]: 'x' }, ip: '1.2.3.4' };
    expect(refreshTokenTracker(req)).toBe('ip:1.2.3.4');
  });
});
