import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import api from '@/lib/api';
import tokenCookies from '@/lib/tokenCookies';
import type { User } from '@/types/api';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  isSuperuser: boolean;
  isHotelAdmin: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const initializeAuth = async () => {
      console.log('[Auth] Starting initialization...');
      
      // Debug cookie state
      const cookieDebug = tokenCookies.debug();
      console.log('[Auth] Cookie state:', cookieDebug);
      
      // Try to get tokens from cookies
      let accessToken = tokenCookies.getAccessToken();
      let refreshToken = tokenCookies.getRefreshToken();
      
      // If no tokens in cookies, try localStorage as fallback (for migration)
      if (!accessToken && !refreshToken && typeof window !== 'undefined') {
        const oldAccessToken = localStorage.getItem('access_token');
        const oldRefreshToken = localStorage.getItem('refresh_token');
        
        console.log('[Auth] Checking localStorage tokens:', !!oldAccessToken, !!oldRefreshToken);
        
        if (oldAccessToken && oldRefreshToken) {
          // Migrate to cookies
          tokenCookies.setTokens(oldAccessToken, oldRefreshToken);
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          
          // Refresh the values after migration
          accessToken = tokenCookies.getAccessToken();
          refreshToken = tokenCookies.getRefreshToken();
        }
      }
      
      // If still no tokens, finish loading
      if (!accessToken) {
        console.log('[Auth] No tokens found, not authenticated');
        setLoading(false);
        return;
      }
      
      console.log('[Auth] Token found, fetching user info...');
      
      // Try to fetch user info using the correct endpoint
      try {
        const response = await api.get('/users/profile');
        console.log('[Auth] User fetched successfully:', response.data);
        setUser(response.data);
      } catch (error) {
        const status = (error as any)?.response?.status;
        const message = (error as any)?.response?.data?.message || (error as any)?.message;
        console.error('[Auth] Error fetching user:', status, message);
        
        // If 401, tokens are invalid - clear them
        if (status === 401) {
          console.log('[Auth] 401 error, clearing tokens');
          tokenCookies.removeAll();
        }
        // For other errors (network, server), keep tokens for retry
      } finally {
        setLoading(false);
        console.log('[Auth] Loading complete');
      }
    };
    
    initializeAuth();
  }, []);

  const login = async (email: string, password: string) => {
    console.log('[Auth] Attempting login...');
    
    try {
      const response = await api.post('/auth/login', { email, password });
      console.log('[Auth] Login response:', response.data);
      
      const { user: userData, token, refreshToken } = response.data;

      console.log('[Auth] Login successful, setting tokens...');
      
      // Store tokens in cookies
      tokenCookies.setTokens(token, refreshToken);
      
      console.log('[Auth] Tokens set, cookie state:', tokenCookies.debug());
      
      setUser(userData);
      router.push('/dashboard');
    } catch (error) {
      console.error('[Auth] Login failed:', error);
      throw error;
    }
  };

  const logout = () => {
    console.log('[Auth] Logging out...');
    tokenCookies.removeAll();
    setUser(null);
    router.push('/login');
  };

  const value: AuthContextType = {
    user,
    loading,
    isAuthenticated: !!user,
    isSuperuser: user?.role === 'SUPERUSER',
    isHotelAdmin: user?.role === 'HOTEL_ADMIN',
    login,
    logout,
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