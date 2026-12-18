import Cookies from 'js-cookie';

const ACCESS_TOKEN_KEY = 'staygo_access_token';
const REFRESH_TOKEN_KEY = 'staygo_refresh_token';
const TOKEN_EXPIRY_DAYS = 7;

// Cookie options - use less restrictive for localhost development
const getCookieOptions = () => {
  // For localhost, don't set SameSite (let browser use default)
  // For production, use 'Lax' for security
  const isLocalhost = typeof window !== 'undefined' && window.location.hostname === 'localhost';
  
  return {
    expires: TOKEN_EXPIRY_DAYS,
    path: '/',
    ...(isLocalhost ? {} : { sameSite: 'Lax' as const }),
  };
};

export const tokenCookies = {
  getAccessToken: (): string | undefined => {
    if (typeof window === 'undefined') return undefined;
    return Cookies.get(ACCESS_TOKEN_KEY);
  },

  getRefreshToken: (): string | undefined => {
    if (typeof window === 'undefined') return undefined;
    return Cookies.get(REFRESH_TOKEN_KEY);
  },

  setAccessToken: (token: string): void => {
    if (typeof window === 'undefined') return;
    tokenCookies.removeAccessToken();
    Cookies.set(ACCESS_TOKEN_KEY, token, getCookieOptions());
  },

  setRefreshToken: (token: string): void => {
    if (typeof window === 'undefined') return;
    tokenCookies.removeRefreshToken();
    Cookies.set(REFRESH_TOKEN_KEY, token, getCookieOptions());
  },

  setTokens: (accessToken: string, refreshToken: string): void => {
    tokenCookies.setAccessToken(accessToken);
    tokenCookies.setRefreshToken(refreshToken);
  },

  removeAccessToken: (): void => {
    if (typeof window === 'undefined') return;
    Cookies.remove(ACCESS_TOKEN_KEY, { path: '/' });
  },

  removeRefreshToken: (): void => {
    if (typeof window === 'undefined') return;
    Cookies.remove(REFRESH_TOKEN_KEY, { path: '/' });
  },

  removeAll: (): void => {
    tokenCookies.removeAccessToken();
    tokenCookies.removeRefreshToken();
  },

  hasTokens: (): boolean => {
    return !!(tokenCookies.getAccessToken() && tokenCookies.getRefreshToken());
  },

  // Debug function
  debug: (): { accessToken: string | undefined; refreshToken: string | undefined } => {
    return {
      accessToken: tokenCookies.getAccessToken() ? 'SET' : 'NOT_SET',
      refreshToken: tokenCookies.getRefreshToken() ? 'SET' : 'NOT_SET',
    };
  }
};

export default tokenCookies;