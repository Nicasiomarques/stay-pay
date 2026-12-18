import { useMutation } from '@tanstack/react-query';
import api from '@/lib/api';
import type { UpdateProfileDto, User } from '@/types/api';

/** PATCH /users/profile — only name and phone are editable from the dashboard. */
export const useUpdateProfile = () => {
  return useMutation({
    mutationFn: async (data: UpdateProfileDto) => {
      const response = await api.patch<Partial<User>>('/users/profile', data);
      return response.data;
    },
  });
};
