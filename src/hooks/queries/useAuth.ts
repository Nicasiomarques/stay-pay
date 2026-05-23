/**
 * useAuth Hook
 * React Query hooks for authentication-related mutations
 */

import {
  useMutation,
  useQueryClient,
  UseMutationOptions,
} from "@tanstack/react-query";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getAuthGateway, dependencies } from "@/config/dependencies";
import { queryKeys } from "@/config/queryClient";
import {
  AuthState,
  LoginCredentials,
  RegistrationData,
  mapLoginCredentialsToDTO,
  mapRegistrationDataToDTO,
} from "@/mappers";
import { showToast } from "@/utils";

const AUTH_TOKEN_KEY = "@staygo:auth_token";
const REFRESH_TOKEN_KEY = "@staygo:refresh_token";

/**
 * Hook to login
 */
export const useLogin = (
  options?: UseMutationOptions<AuthState, Error, LoginCredentials>
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (credentials: LoginCredentials) => {
      const dto = mapLoginCredentialsToDTO(credentials);
      return getAuthGateway().login(dto);
    },
    onSuccess: async (data) => {
      // Store auth token in HTTP client
      dependencies.httpClient.setAuthToken(data.token);

      // Cache user data
      queryClient.setQueryData(queryKeys.auth.user(), data.user);

      // Store token in AsyncStorage for persistence
      try {
        await AsyncStorage.setItem(AUTH_TOKEN_KEY, data.token);
        await AsyncStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken);
        
        // Store token expiration if available
        if (data.expiresAt) {
          await AsyncStorage.setItem('@staygo:token_expires_at', data.expiresAt);
        }
      } catch (error) {
        console.error("Error storing auth tokens:", error);
      }

      showToast.success('Bem-vindo de volta!');
    },
    onError: () => {
      showToast.error('Email ou senha incorretos');
    },
    ...options,
  });
};

/**
 * Hook to register
 */
export const useRegister = (
  options?: UseMutationOptions<AuthState, Error, RegistrationData>
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userData: RegistrationData) => {
      const dto = mapRegistrationDataToDTO(userData);
      return getAuthGateway().register(dto);
    },
    onSuccess: async (data) => {
      // Store auth token in HTTP client
      dependencies.httpClient.setAuthToken(data.token);

      // Cache user data
      queryClient.setQueryData(queryKeys.auth.user(), data.user);

      // Store token in AsyncStorage for persistence
      try {
        await AsyncStorage.setItem(AUTH_TOKEN_KEY, data.token);
        await AsyncStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken);
      } catch (error) {
        console.error("Error storing auth tokens:", error);
      }

      showToast.success('Conta criada com sucesso!');
    },
    onError: () => {
      showToast.error('Erro ao criar conta. Tente novamente');
    },
    ...options,
  });
};

/**
 * Hook to logout
 */
export const useLogout = (
  options?: UseMutationOptions<{ message: string }, Error, void>
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => getAuthGateway().logout(),
    onSuccess: async () => {
      // Clear auth token from HTTP client
      dependencies.httpClient.setAuthToken(null);

      // Clear all cached data
      queryClient.clear();

      // Remove tokens from AsyncStorage
      try {
        await AsyncStorage.multiRemove([AUTH_TOKEN_KEY, REFRESH_TOKEN_KEY]);
      } catch (error) {
        console.error("Error removing auth tokens:", error);
      }

      showToast.info('Sessão encerrada');
    },
    ...options,
  });
};

/**
 * Hook to refresh auth token
 */
export const useRefreshToken = (
  options?: UseMutationOptions<
    { token: string; refreshToken: string; expiresAt: string },
    Error,
    string
  >
) => {
  return useMutation({
    mutationFn: (refreshToken: string) =>
      getAuthGateway().refreshToken(refreshToken),
    onSuccess: async (data) => {
      // Update auth token in HTTP client
      dependencies.httpClient.setAuthToken(data.token);

      // Update tokens in AsyncStorage
      try {
        await AsyncStorage.setItem(AUTH_TOKEN_KEY, data.token);
        await AsyncStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken);
      } catch (error) {
        console.error("Error updating auth tokens:", error);
      }
    },
    ...options,
  });
};

/**
 * Hook to request password reset
 */
export const useForgotPassword = (
  options?: UseMutationOptions<
    { message: string; resetToken: string },
    Error,
    string
  >
) => {
  return useMutation({
    mutationFn: (email: string) => getAuthGateway().forgotPassword(email),
    onSuccess: () => {
      showToast.success('Email de recuperação enviado');
    },
    onError: () => {
      showToast.error('Erro ao enviar email. Tente novamente');
    },
    ...options,
  });
};

/**
 * Hook to reset password
 */
export const useResetPassword = (
  options?: UseMutationOptions<
    { message: string },
    Error,
    { resetToken: string; newPassword: string }
  >
) => {
  return useMutation({
    mutationFn: ({ resetToken, newPassword }) =>
      getAuthGateway().resetPassword(resetToken, newPassword),
    onSuccess: () => {
      showToast.success('Senha alterada com sucesso');
    },
    onError: () => {
      showToast.error('Erro ao alterar senha. Tente novamente');
    },
    ...options,
  });
};

/**
 * Initialize auth from AsyncStorage on app load
 * Validates token and clears if expired
 */
export const initializeAuth = async () => {
  try {
    const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
    const expiresAt = await AsyncStorage.getItem('@staygo:token_expires_at');
    
    if (token) {
      // If we don't have expiration data, clear the token to be safe
      // This handles legacy tokens stored before expiresAt was saved
      if (!expiresAt) {
        console.log('Token without expiration data found, clearing for safety...');
        await AsyncStorage.multiRemove([AUTH_TOKEN_KEY, REFRESH_TOKEN_KEY, '@staygo:token_expires_at']);
        dependencies.httpClient.setAuthToken(null);
        return;
      }
      
      // Check if token is expired
      const expirationTime = new Date(expiresAt).getTime();
      const currentTime = Date.now();
      
      // If token is expired or will expire in next 5 minutes, clear it
      if (currentTime >= expirationTime - 5 * 60 * 1000) {
        console.log('Token expired or about to expire, clearing...');
        await AsyncStorage.multiRemove([AUTH_TOKEN_KEY, REFRESH_TOKEN_KEY, '@staygo:token_expires_at']);
        dependencies.httpClient.setAuthToken(null);
        return;
      }
      
      // Token is valid, set it
      dependencies.httpClient.setAuthToken(token);
    }
  } catch (error) {
    console.error("Error initializing auth:", error);
  }
};

/**
 * Get stored refresh token
 */
export const getStoredRefreshToken = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem(REFRESH_TOKEN_KEY);
  } catch (error) {
    console.error("Error getting refresh token:", error);
    return null;
  }
};

/**
 * Check if user is authenticated (async - for use in effects)
 * Returns true if auth token exists
 */
export const isAuthenticated = async (): Promise<boolean> => {
  try {
    const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
    return !!token;
  } catch (error) {
    console.error("Error checking authentication:", error);
    return false;
  }
};

import { useState, useEffect } from 'react';

/**
 * Hook to check if user is authenticated
 * Returns boolean | null (null while loading)
 */
export const useIsAuthenticated = (): boolean | null => {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    const checkAuth = async () => {
      const auth = await isAuthenticated();
      setAuthenticated(auth);
    };
    checkAuth();
  }, []);

  return authenticated;
};
