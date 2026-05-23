/**
 * useProfile Hook
 * React Query hooks for user profile queries and mutations
 */

import {
  useQuery,
  useMutation,
  useQueryClient,
  UseQueryOptions,
  UseMutationOptions,
} from '@tanstack/react-query';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getProfileGateway, dependencies } from '@/config/dependencies';
import { queryKeys } from '@/config/queryClient';
import { UserProfile } from '@/mappers';
import { UpdateProfileData } from '@/repositories/ProfileGateway';
import { showToast } from '@/utils';

interface UseUserProfileOptions extends Omit<UseQueryOptions<UserProfile>, 'queryKey' | 'queryFn'> {
  enabled?: boolean;
}

const AUTH_TOKEN_KEY = '@staygo:auth_token';
const REFRESH_TOKEN_KEY = '@staygo:refresh_token';
const TOKEN_EXPIRES_KEY = '@staygo:token_expires_at';

/**
 * Hook to fetch current user's profile
 * Disabled by default - pass enabled: true when user is authenticated
 * Handles 401 errors silently without clearing all cache
 */
export const useUserProfile = (
  options?: UseUserProfileOptions
) => {
  const isEnabled = options?.enabled ?? false;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { enabled: _enabled, ...restOptions } = options ?? {};
  
  return useQuery({
    queryKey: queryKeys.profile.current(),
    queryFn: () => getProfileGateway().getProfile(),
    enabled: isEnabled,
    retry: (failureCount, error: any) => {
      if (error?.status === 401) return false;
      return failureCount < 3;
    },
    refetchOnWindowFocus: false,
    ...restOptions,
  });
};

/**
 * Hook to update user profile
 */
export const useUpdateProfile = (
  options?: UseMutationOptions<UserProfile, Error, UpdateProfileData>
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateProfileData) => getProfileGateway().updateProfile(data),
    onSuccess: (updatedProfile) => {
      // Update cached profile data
      queryClient.setQueryData(queryKeys.profile.current(), updatedProfile);
      showToast.success('Perfil atualizado com sucesso');
    },
    onError: () => {
      showToast.error('Erro ao atualizar perfil');
    },
    ...options,
  });
};

/**
 * Hook to upload avatar
 */
export const useUploadAvatar = (
  options?: UseMutationOptions<{
    url: string;
    filename: string;
  }, Error, File | FormData>
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File | FormData) => getProfileGateway().uploadAvatar(file),
    onSuccess: (uploadResponse) => {
      // Update cached profile with new avatar
      queryClient.setQueryData<UserProfile | undefined>(
        queryKeys.profile.current(),
        (oldData) => oldData ? { ...oldData, avatar: uploadResponse.url } : undefined
      );
      showToast.success('Foto atualizada com sucesso');
    },
    onError: () => {
      showToast.error('Erro ao atualizar foto');
    },
    ...options,
  });
};

/**
 * Hook to delete user account
 */
export const useDeleteAccount = (
  options?: UseMutationOptions<boolean, Error, void>
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => getProfileGateway().deleteAccount(),
    onSuccess: () => {
      // Clear all cached data
      queryClient.clear();
      showToast.info('Conta eliminada com sucesso');
    },
    onError: () => {
      showToast.error('Erro ao eliminar conta');
    },
    ...options,
  });
};
