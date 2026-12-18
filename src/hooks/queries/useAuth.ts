/**
 * useAuth Hook
 * React Query hooks for authentication-related mutations.
 * Tokens are persisted through tokenStorage (expo-secure-store).
 */

import {
  useMutation,
  useQueryClient,
  UseMutationOptions,
} from "@tanstack/react-query";
import { getAuthGateway, getProfileGateway, dependencies } from "@/config/dependencies";
import { queryKeys } from "@/config/queryClient";
import { tokenStorage } from "@/lib/tokenStorage";
import { useAuthSession } from "@/hooks/useAuthSession";
import {
  AuthState,
  LoginCredentials,
  RegistrationData,
  mapLoginCredentialsToDTO,
  mapRegistrationDataToDTO,
} from "@/mappers";
import { showToast, getApiErrorMessage } from "@/utils";

/** Persists a fresh session (login / register / refresh) */
const persistSession = async (data: { token: string; refreshToken: string; expiresAt?: string }) => {
  dependencies.httpClient.setAuthToken(data.token);
  try {
    await tokenStorage.save(data);
  } catch (error) {
    if (__DEV__) console.warn("Error storing auth tokens:", error);
  }
};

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
      await persistSession(data);
      queryClient.setQueryData(queryKeys.auth.user(), data.user);
      showToast.success("Bem-vindo de volta!");
    },
    onError: (error) => {
      showToast.error(
        getApiErrorMessage(error, "Não foi possível entrar. Tente novamente.", {
          401: "Email ou palavra-passe incorretos",
        })
      );
    },
    ...options,
  });
};

/**
 * Hook to register.
 * The backend does not accept a phone on register, so it is saved on the
 * profile right after the account is created (best effort).
 */
export const useRegister = (
  options?: UseMutationOptions<AuthState, Error, RegistrationData>
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userData: RegistrationData) => {
      const dto = mapRegistrationDataToDTO(userData);
      const result = await getAuthGateway().register(dto);
      await persistSession(result);
      if (userData.phone) {
        await getProfileGateway()
          .updateProfile({ phone: userData.phone })
          .catch(() => undefined);
      }
      return result;
    },
    onSuccess: async (data) => {
      queryClient.setQueryData(queryKeys.auth.user(), data.user);
      showToast.success("Conta criada com sucesso!");
    },
    onError: (error) => {
      showToast.error(
        getApiErrorMessage(error, "Erro ao criar conta. Tente novamente.", {
          409: "Este email já está registado. Faça login ou use outro email.",
        })
      );
    },
    ...options,
  });
};

/**
 * Hook to logout.
 * Revokes the refresh token on the server (best effort) and always clears the local session.
 */
export const useLogout = (
  options?: UseMutationOptions<void, Error, void>
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const refreshToken = tokenStorage.getRefreshToken();
      try {
        await getAuthGateway().logout(refreshToken);
      } catch (error) {
        // Server may be unreachable or the access token expired; local logout still happens
        if (__DEV__) console.warn("Logout request failed:", error);
      }
      dependencies.httpClient.setAuthToken(null);
      await tokenStorage.clear();
    },
    onSuccess: () => {
      queryClient.clear();
      showToast.info("Sessão encerrada");
    },
    ...options,
  });
};

/**
 * Hook to request a password reset code (emailed, 6 digits).
 * The API answers the same for unknown emails, so the toast does not confirm the account exists.
 */
export const useForgotPassword = (
  options?: UseMutationOptions<{ message: string }, Error, string>
) => {
  return useMutation({
    mutationFn: (email: string) => getAuthGateway().forgotPassword({ email }),
    onSuccess: () => {
      showToast.success("Se o email estiver registado, receberá um código de 6 dígitos");
    },
    onError: (error) => {
      showToast.error(getApiErrorMessage(error, "Erro ao enviar email. Tente novamente."));
    },
    ...options,
  });
};

export interface ResetPasswordInput {
  email: string;
  code: string;
  newPassword: string;
}

/**
 * Hook to set a new password with the emailed code
 */
export const useResetPassword = (
  options?: UseMutationOptions<{ message: string }, Error, ResetPasswordInput>
) => {
  return useMutation({
    mutationFn: (input: ResetPasswordInput) => getAuthGateway().resetPassword(input),
    onSuccess: () => {
      showToast.success("Palavra-passe alterada. Inicie sessão com a nova palavra-passe.");
    },
    onError: (error) => {
      const invalidCode = "Código inválido ou expirado. Verifique o código ou peça um novo.";
      showToast.error(
        getApiErrorMessage(error, "Erro ao alterar a palavra-passe. Tente novamente.", {
          400: invalidCode,
          401: invalidCode,
        })
      );
    },
    ...options,
  });
};

/**
 * Initialize auth on app load:
 * migrates legacy AsyncStorage tokens to SecureStore (once) and loads the session.
 * An expired access token is kept: the HTTP client refreshes it on the first 401.
 */
export const initializeAuth = async () => {
  await tokenStorage.ensureLoaded();
  dependencies.httpClient.setAuthToken(tokenStorage.getAccessToken());
};

/**
 * Get stored refresh token
 */
export const getStoredRefreshToken = async (): Promise<string | null> => {
  await tokenStorage.ensureLoaded();
  return tokenStorage.getRefreshToken();
};

/**
 * Check if user is authenticated (async - for use in effects)
 */
export const isAuthenticated = async (): Promise<boolean> => {
  await tokenStorage.ensureLoaded();
  return tokenStorage.hasSession();
};

/**
 * Hook to check if user is authenticated
 * Returns boolean | null (null while loading)
 */
export const useIsAuthenticated = (): boolean | null => useAuthSession();
