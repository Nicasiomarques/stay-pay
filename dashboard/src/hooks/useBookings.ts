import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { Booking } from '@/types/api';

export const useBookings = (hotelId?: number, status?: string) => {
  return useQuery({
    queryKey: ['bookings', hotelId, status],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (hotelId) params.append('hotelId', hotelId.toString());
      if (status) params.append('status', status);
      const queryString = params.toString();
      const response = await api.get<Booking[]>(`/bookings${queryString ? `?${queryString}` : ''}`);
      return response.data;
    },
    enabled: !!hotelId,
  });
};

export const useBookingStats = (hotelId?: number) => {
  return useQuery({
    queryKey: ['bookings', 'stats', hotelId],
    queryFn: async () => {
      const params = hotelId ? `?hotelId=${hotelId}` : '';
      const response = await api.get(`/bookings/stats${params}`);
      return response.data;
    },
    enabled: !!hotelId,
  });
};

export const useUpdateBookingStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const response = await api.patch<Booking>(`/bookings/${id}/status`, { status });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'stats'] });
    },
  });
};
