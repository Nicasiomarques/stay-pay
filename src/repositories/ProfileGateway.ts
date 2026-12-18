/**
 * Profile Gateway
 * Handles all profile-related API calls
 */

import { IHttpClient } from '@/lib/httpClient';
import * as DTOs from '@/types/dto';
import { UserProfile, mapUserProfileDTOToUserProfile } from '@/mappers';

export interface UpdateProfileData {
  name?: string;
  phone?: string;
  preferences?: {
    language?: string;
    currency?: string;
    notifications?: boolean;
  };
}

export const createProfileGateway = (httpClient: IHttpClient) => {
  /**
   * Get current user's profile
   */
  const getProfile = async (): Promise<UserProfile> => {
    const response = await httpClient.get<DTOs.UserProfileDTO>('/users/profile');
    return mapUserProfileDTOToUserProfile(response.data);
  };

  /**
   * Update user profile
   */
  const updateProfile = async (data: UpdateProfileData): Promise<UserProfile> => {
    const response = await httpClient.patch<DTOs.UserProfileDTO>('/users/profile', data);
    return mapUserProfileDTOToUserProfile(response.data);
  };

  /**
   * Upload profile avatar — POST /users/avatar { avatar: "data:image/...;base64,..." }
   * @returns the stored avatar (data URL)
   */
  const uploadAvatar = async (avatarDataUrl: string): Promise<{ avatar: string }> => {
    const response = await httpClient.post<{ avatar: string }>(
      '/users/avatar',
      { avatar: avatarDataUrl },
      { timeout: 60000 }
    );
    return response.data;
  };

  /**
   * Delete user account
   */
  const deleteAccount = async (): Promise<boolean> => {
    const response = await httpClient.delete<DTOs.DeleteAccountResponseDTO>('/users/profile');
    return response.data.success;
  };

  return {
    getProfile,
    updateProfile,
    uploadAvatar,
    deleteAccount,
  };
};

export type ProfileGateway = ReturnType<typeof createProfileGateway>;
