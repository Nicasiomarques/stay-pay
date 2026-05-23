import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { Staff, CreateStaffDto, UpdateStaffDto } from '@/types/api';

export const useStaff = (hotelId?: number) => {
  return useQuery({
    queryKey: ['staff', hotelId],
    queryFn: async () => {
      const params = hotelId ? `?hotelId=${hotelId}` : '';
      const response = await api.get<Staff[]>(`/staff${params}`);
      return response.data;
    },
    enabled: !!hotelId,
  });
};

export const useCreateStaff = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateStaffDto) => {
      const response = await api.post<Staff>('/staff', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff'] });
    },
  });
};

export const useUpdateStaff = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: UpdateStaffDto }) => {
      const response = await api.patch<Staff>(`/staff/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff'] });
    },
  });
};

export const useDeleteStaff = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, hotelId }: { id: number; hotelId: number }) => {
      await api.delete(`/staff/${id}`);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['staff', variables.hotelId] });
    },
  });
};
