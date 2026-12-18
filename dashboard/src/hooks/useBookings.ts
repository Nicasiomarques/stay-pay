import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { normalizeBooking, normalizeBookingList, normalizeBookingStats } from '@/lib/normalize';
import type { BookingStatus } from '@/types/api';

/**
 * Lists bookings. The backend scopes the result by role: HOTEL_ADMIN only ever gets its own
 * hotel; SUPERUSER gets every hotel unless `hotelId` is given.
 */
export const useBookings = (hotelId?: number, status?: BookingStatus) => {
  return useQuery({
    queryKey: ['bookings', 'list', hotelId ?? null, status ?? null],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (hotelId) params.append('hotelId', hotelId.toString());
      if (status) params.append('status', status);
      const queryString = params.toString();
      const response = await api.get(`/bookings${queryString ? `?${queryString}` : ''}`);
      return normalizeBookingList(response.data);
    },
  });
};

export const useBookingStats = (hotelId?: number) => {
  return useQuery({
    queryKey: ['bookings', 'stats', hotelId ?? null],
    queryFn: async () => {
      const params = hotelId ? `?hotelId=${hotelId}` : '';
      const response = await api.get(`/bookings/stats${params}`);
      return normalizeBookingStats(response.data);
    },
  });
};

export const useUpdateBookingStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: BookingStatus }) => {
      const response = await api.patch(`/bookings/${id}/status`, { status });
      const data = response.data?.booking ?? response.data;
      return normalizeBooking(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
};
