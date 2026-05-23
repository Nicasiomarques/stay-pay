/**
 * Profile Gateway
 * Handles all profile-related API calls
 */

import { IHttpClient } from '@/lib/httpClient';
import * as DTOs from '@/types/dto';
import { UserProfile, mapUserProfileDTOToUserProfile } from '@/mappers';
import { UploadResponse } from '@/types/dto/upload.dto';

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
   * Upload profile avatar using FormData
   * @param file - Image file or FormData to upload
   * @returns UploadResponse with the avatar URL
   */
  const uploadAvatar = async (file: File | FormData): Promise<UploadResponse> => {
    const formData = file instanceof FormData 
      ? file 
      : createAvatarFormData(file);

    const response = await httpClient.post<UploadResponse>(
      '/users/profile/avatar',
      formData,
      {
        headers: {
          // Não definir Content-Type - deixar o fetch definir automaticamente com boundary
        },
        timeout: 60000, // 1 minuto para upload de avatar
      }
    );
    return response.data;
  };

  /**
   * Helper to create FormData from File
   */
  const createAvatarFormData = (file: File): FormData => {
    const formData = new FormData();
    
    formData.append('avatar', {
      uri: (file as any).uri || file.name,
      type: (file as any).type || 'image/jpeg',
      name: file.name || 'avatar.jpg',
    } as any);

    return formData;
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
