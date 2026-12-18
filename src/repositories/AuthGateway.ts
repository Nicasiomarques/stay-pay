import { IHttpClient } from "@/lib/httpClient";
import * as DTOs from "@/types/dto";
import { mapUserDTOToUser, AuthState } from "@/mappers";

export const createAuthGateway = (httpClient: IHttpClient) => {
  const login = async (credentials: DTOs.LoginRequestDTO): Promise<AuthState> => {
    const response = await httpClient.post<DTOs.LoginResponseDTO>("/auth/login", credentials);

    return {
      user: mapUserDTOToUser(response.data.user),
      token: response.data.token,
      refreshToken: response.data.refreshToken,
      expiresAt: response.data.expiresAt,
    };
  };

  const register = async (userData: DTOs.RegisterRequestDTO): Promise<AuthState> => {
    const response = await httpClient.post<DTOs.RegisterResponseDTO>(
      "/auth/register",
      userData
    );

    return {
      user: mapUserDTOToUser(response.data.user),
      token: response.data.token,
      refreshToken: response.data.refreshToken,
      expiresAt: response.data.expiresAt,
    };
  };

  const logout = async (refreshToken?: string | null): Promise<{ message: string }> => {
    const response = await httpClient.post<DTOs.LogoutResponseDTO>(
      "/auth/logout",
      refreshToken ? { refreshToken } : {}
    );
    return { message: response.data.message };
  };

  const refreshToken = async (refreshToken: string): Promise<{
    token: string;
    refreshToken: string;
    expiresAt: string;
  }> => {
    const response = await httpClient.post<DTOs.RefreshTokenResponseDTO>(
      "/auth/refresh", { refreshToken });

    return {
      token: response.data.token,
      refreshToken: response.data.refreshToken,
      expiresAt: response.data.expiresAt,
    };
  };

  /** Emails a 6-digit reset code (the API answers 200 even for an unknown email) */
  const forgotPassword = async (
    request: DTOs.ForgotPasswordRequestDTO
  ): Promise<{ message: string }> => {
    const response = await httpClient.post<DTOs.ForgotPasswordResponseDTO>("/auth/forgot-password", request);
    return { message: response.data.message };
  };

  /** Sets a new password with the emailed code (400/401 when the code is wrong or expired) */
  const resetPassword = async (
    request: DTOs.ResetPasswordRequestDTO
  ): Promise<{ message: string }> => {
    const response = await httpClient.post<DTOs.ResetPasswordResponseDTO>("/auth/reset-password", request);
    return { message: response.data.message };
  };

  return {
    login,
    register,
    logout,
    refreshToken,
    forgotPassword,
    resetPassword,
  };
};

export type AuthGateway = ReturnType<typeof createAuthGateway>;
