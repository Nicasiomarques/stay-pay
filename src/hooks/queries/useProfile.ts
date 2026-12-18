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
import { getProfileGateway } from '@/config/dependencies';
import { queryKeys } from '@/config/queryClient';
import { UserProfile } from '@/mappers';
import { UpdateProfileData } from '@/repositories/ProfileGateway';
import { showToast, getApiErrorMessage } from '@/utils';

interface UseUserProfileOptions extends Omit<UseQueryOptions<UserProfile>, 'queryKey' | 'queryFn'> {
  enabled?: boolean;
}

/**
 * Hook to fetch current user's profile
 * Disabled by default - pass enabled: true when user is authenticated
 * Handles 401 errors silently without clearing all cache
 */
export const useUserProfile = (
  options?: UseUserProfileOptions
) => {
  const { enabled: isEnabled = false, ...restOptions } = options ?? {};
  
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
    onError: (error) => {
      showToast.error(getApiErrorMessage(error, 'Erro ao atualizar perfil'));
    },
    ...options,
  });
};

/**
 * Hook to upload avatar (base64 data URL)
 */
export const useUploadAvatar = (
  options?: UseMutationOptions<{ avatar: string }, Error, string>
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (avatarDataUrl: string) => getProfileGateway().uploadAvatar(avatarDataUrl),
    onSuccess: (result) => {
      queryClient.setQueryData<UserProfile | undefined>(
        queryKeys.profile.current(),
        (oldData) => (oldData ? { ...oldData, avatar: result.avatar } : undefined)
      );
      showToast.success('Foto atualizada com sucesso');
    },
    onError: (error) => {
      showToast.error(getApiErrorMessage(error, 'Erro ao atualizar foto'));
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
