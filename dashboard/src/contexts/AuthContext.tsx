import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import api, { isNetworkError } from '@/lib/api';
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

  // The session lives in HttpOnly cookies (invisible to JS): ask the API who we are. A 401 is
  // retried once by the api interceptor after refreshing the cookies.
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const response = await api.get<User>('/users/profile');
        setUser(response.data);
        setNetworkError(false);
      } catch (error) {
        if (isNetworkError(error)) {
          setNetworkError(true);
          logger.error('[Auth] Network error during initialization');
        } else {
          const status = (error as AxiosError)?.response?.status;
          if (status !== 401) logger.error('[Auth] Could not load the session', error);
          setUser(null);
        }
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    // The backend sets the HttpOnly cookies; the body has { user, expiresAt } only.
    const response = await api.post<{ user: User }>('/auth/login', { email, password });
    setUser(response.data.user);
    setNetworkError(false);
    router.push('/dashboard');
  }, [router]);

  const logout = useCallback(async () => {
    try {
      // Revokes the refresh token and clears the cookies; local logout proceeds even if this fails.
      await api.post('/auth/logout', {});
    } catch (error) {
      logger.error('[Auth] Logout request failed', error);
    } finally {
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