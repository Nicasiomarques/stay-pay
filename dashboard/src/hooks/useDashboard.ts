import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { normalizeBookingList, normalizeDashboardStats, normalizeRevenue } from '@/lib/normalize';
import type { OccupancyResponse, RevenuePeriod } from '@/types/api';
import { toNumber } from '@/lib/format';

export const useDashboardStats = (hotelId?: number) => {
  return useQuery({
    queryKey: ['dashboard', 'stats', hotelId ?? null],
    queryFn: async () => {
      const params = hotelId ? `?hotelId=${hotelId}` : '';
      const response = await api.get(`/dashboard/stats${params}`);
      return normalizeDashboardStats(response.data);
    },
  });
};

/** Revenue over time. Without `hotelId` a SUPERUSER gets every hotel combined. */
export const useRevenueData = (hotelId: number | undefined, period: RevenuePeriod = '30d') => {
  return useQuery({
    queryKey: ['dashboard', 'revenue', hotelId ?? null, period],
    queryFn: async () => {
      const params = new URLSearchParams({ period });
      if (hotelId) params.append('hotelId', hotelId.toString());
      const response = await api.get(`/dashboard/revenue?${params.toString()}`);
      return normalizeRevenue(response.data, period);
    },
  });
};

/** Current-month occupancy for one hotel (the endpoint requires a hotel). */
export const useOccupancyData = (hotelId: number | undefined) => {
  return useQuery({
    queryKey: ['dashboard', 'occupancy', hotelId ?? null],
    queryFn: async (): Promise<OccupancyResponse> => {
      const response = await api.get(`/dashboard/occupancy/${hotelId}`);
      const raw = response.data ?? {};
      return {
        hotelId: toNumber(raw.hotelId) || (hotelId as number),
        occupancyRate: toNumber(raw.occupancyRate),
        totalRooms: toNumber(raw.totalRooms),
        currentMonth: { totalBookings: toNumber(raw.currentMonth?.totalBookings) },
      };
    },
    enabled: !!hotelId,
  });
};

export const useRecentBookings = (hotelId?: number, limit: number = 10) => {
  return useQuery({
    queryKey: ['dashboard', 'bookings', hotelId ?? null, limit],
    queryFn: async () => {
      const params = hotelId ? `?hotelId=${hotelId}&limit=${limit}` : `?limit=${limit}`;
      const response = await api.get(`/dashboard/bookings${params}`);
      return normalizeBookingList(response.data);
    },
  });
};
