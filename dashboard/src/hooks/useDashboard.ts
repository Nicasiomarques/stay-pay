import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import type { DashboardStats, RevenueData } from '@/types/api';

export const useDashboardStats = (hotelId?: number) => {
  return useQuery({
    queryKey: ['dashboard', 'stats', hotelId],
    queryFn: async () => {
      const params = hotelId ? `?hotelId=${hotelId}` : '';
      const response = await api.get<DashboardStats>(`/dashboard/stats${params}`);
      return response.data;
    },
  });
};

export const useRevenueData = (hotelId: number | undefined, period: string = '7d') => {
  return useQuery({
    queryKey: ['dashboard', 'revenue', hotelId, period],
    queryFn: async () => {
      const params = hotelId ? `?hotelId=${hotelId}&period=${period}` : `?period=${period}`;
      const response = await api.get<RevenueData[]>(`/dashboard/revenue${params}`);
      return response.data;
    },
    enabled: !!hotelId,
  });
};

export const useOccupancyData = (hotelId: number, period: string = '7d') => {
  return useQuery({
    queryKey: ['dashboard', 'occupancy', hotelId, period],
    queryFn: async () => {
      const response = await api.get<{ date: string; rate: number }[]>(
        `/dashboard/occupancy/${hotelId}?period=${period}`
      );
      return response.data;
    },
    enabled: !!hotelId,
  });
};

export const useRecentBookings = (hotelId?: number, limit: number = 10) => {
  return useQuery({
    queryKey: ['dashboard', 'bookings', hotelId, limit],
    queryFn: async () => {
      const params = hotelId ? `?hotelId=${hotelId}&limit=${limit}` : `?limit=${limit}`;
      const response = await api.get(`/dashboard/bookings${params}`);
      return response.data;
    },
  });
};
