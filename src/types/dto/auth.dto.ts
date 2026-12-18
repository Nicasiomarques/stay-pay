/**
 * Data Transfer Objects (DTOs) for Authentication API responses
 * These types represent the raw data structure from the API
 */

export interface UserDTO {
  id: number;
  name: string;
  email: string;
  phone: string;
  avatar: string | null;
  createdAt: string;
  updatedAt: string;
  preferences: {
    language: string;
    currency: string;
    notifications: boolean;
  };
}

export interface AuthTokenDTO {
  token: string;
  refreshToken: string;
  userId: string;
  expiresAt: string;
}

// API Response types
export interface LoginResponseDTO {
  user: UserDTO;
  token: string;
  refreshToken: string;
  expiresAt: string;
}

export interface RegisterResponseDTO {
  user: UserDTO;
  token: string;
  refreshToken: string;
  expiresAt: string;
}

export interface RefreshTokenResponseDTO {
  token: string;
  refreshToken: string;
  expiresAt: string;
}

export interface LogoutResponseDTO {
  message: string;
}

/** Always 200 (also for an unknown email): a 6-digit code is emailed when the account exists */
export interface ForgotPasswordResponseDTO {
  message: string;
}

export interface ResetPasswordResponseDTO {
  message: string;
}

// API Request types
export interface LoginRequestDTO {
  email: string;
  password: string;
}

export interface RegisterRequestDTO {
  name: string;
  email: string;
  password: string;
  avatar?: string;
}

export interface RefreshTokenRequestDTO {
  refreshToken: string;
}

export interface ForgotPasswordRequestDTO {
  email: string;
}

/** 400/401 on a wrong or expired code (max 5 attempts per code) */
export interface ResetPasswordRequestDTO {
  email: string;
  /** 6-digit code sent by email */
  code: string;
  /** Minimum 8 characters */
  newPassword: string;
}
