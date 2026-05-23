import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { Hotel, HotelListResponse, HotelDetailResponse } from '@/types/api';

export const useHotels = (params?: { location?: string; limit?: number }) => {
  return useQuery({
    queryKey: ['hotels', params],
    queryFn: async () => {
      console.log('[useHotels] Fetching hotels with params:', params);
      const queryParams = new URLSearchParams();
      if (params?.location) queryParams.append('location', params.location);
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      const queryString = queryParams.toString();
      console.log('[useHotels] Request URL:', `/hotels${queryString ? `?${queryString}` : ''}`);
      const response = await api.get<HotelListResponse>(`/hotels${queryString ? `?${queryString}` : ''}`);
      console.log('[useHotels] Response data:', response.data);
      return response.data.hotels;
    },
  });
};

export const useHotel = (id: number, disabled = false) => {
  return useQuery({
    queryKey: ['hotel', id],
    queryFn: async () => {
      const response = await api.get<HotelDetailResponse>(`/hotels/${id}`);
      return response.data.hotel;
    },
    enabled: !disabled && !!id,
  });
};

interface CreateHotelDto {
  name: string;
  description: string;
  location: string;
  amenities: string[];
  images: string[];
  rating: number;
}

interface UpdateHotelDto {
  name?: string;
  description?: string;
  location?: string;
  amenities?: string[];
  images?: string[];
  rating?: number;
}

export const useCreateHotel = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateHotelDto) => {
      const response = await api.post<Hotel>('/hotels', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hotels'] });
    },
  });
};

export const useUpdateHotel = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: UpdateHotelDto }) => {
      const response = await api.patch<Hotel>(`/hotels/${id}`, data);
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['hotels'] });
      queryClient.invalidateQueries({ queryKey: ['hotel', variables.id] });
    },
  });
};

export const useDeleteHotel = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/hotels/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hotels'] });
    },
  });
};
