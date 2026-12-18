import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import api, { isNetworkError } from '@/lib/api';
import tokenCookies from '@/lib/tokenCookies';
import { logger } from '@/lib/logger';
import type { User } from '@/types/api';
import { AxiosError } from 'axios';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  isSuperuser: boolean;
  isHotelAdmin: boolean;
  networkError: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  /** Replace the cached user after a profile update. */
  updateUser: (patch: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [networkError, setNetworkError] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const initializeAuth = async () => {
      const accessToken = tokenCookies.getAccessToken();
      const refreshToken = tokenCookies.getRefreshToken();

      if (!accessToken && !refreshToken) {
        setLoading(false);
        return;
      }

      if (!accessToken && refreshToken) {
        try {
          const response = await api.post('/auth/refresh', { refreshToken });
          const { token, refreshToken: newRefreshToken } = response.data;
          tokenCookies.setTokens(token, newRefreshToken);

          const profileResponse = await api.get('/users/profile');
          setUser(profileResponse.data);
        } catch {
          tokenCookies.removeAll();
        } finally {
          setLoading(false);
        }
        return;
      }

      try {
        const response = await api.get('/users/profile');
        setUser(response.data);
        setNetworkError(false);
      } catch (error) {
        if (isNetworkError(error)) {
          setNetworkError(true);
          logger.error('[Auth] Network error during initialization');
        } else {
          const status = (error as AxiosError)?.response?.status;
          if (status === 401 || status === 431) {
            tokenCookies.removeAll();
          }
        }
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    const { user: userData, token, refreshToken } = response.data;

    tokenCookies.setTokens(token, refreshToken);
    setUser(userData);
    setNetworkError(false);
    router.push('/dashboard');
  }, [router]);

  const logout = useCallback(async () => {
    const refreshToken = tokenCookies.getRefreshToken();
    try {
      // Revoke the refresh token server-side; local logout proceeds even if this fails.
      if (tokenCookies.getAccessToken()) {
        await api.post('/auth/logout', refreshToken ? { refreshToken } : {});
      }
    } catch (error) {
      logger.error('[Auth] Logout request failed', error);
    } finally {
      tokenCookies.removeAll();
      setUser(null);
      router.push('/login');
    }
  }, [router]);

  const updateUser = useCallback((patch: Partial<User>) => {
    setUser((current) => (current ? { ...current, ...patch } : current));
  }, []);

  const value: AuthContextType = {
    user,
    loading,
    isAuthenticated: !!user,
    isSuperuser: user?.role === 'SUPERUSER',
    isHotelAdmin: user?.role === 'HOTEL_ADMIN',
    networkError,
    login,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}