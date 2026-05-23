import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { Hotel, HotelListResponse, HotelDetailResponse } from '@/types/api';
import type { HotelFiltersQuery } from '@/types/hotel-filters';

interface HotelsResult {
  hotels: Hotel[];
  meta: {
    total: number;
    page: number;
    perPage: number;
    totalPages: number;
  } | null;
}

export const useHotels = (filters?: HotelFiltersQuery) => {
  return useQuery({
    queryKey: ['hotels', filters],
    queryFn: async (): Promise<HotelsResult> => {
      const queryParams = new URLSearchParams();
      if (filters?.location) queryParams.append('location', filters.location);
      if (filters?.minPrice !== undefined) queryParams.append('minPrice', filters.minPrice.toString());
      if (filters?.maxPrice !== undefined) queryParams.append('maxPrice', filters.maxPrice.toString());
      if (filters?.minRating !== undefined) queryParams.append('minRating', filters.minRating.toString());
      if (filters?.amenities && filters.amenities.length > 0) {
        filters.amenities.forEach((a) => queryParams.append('amenities', a));
      }
      if (filters?.categories && filters.categories.length > 0) {
        filters.categories.forEach((c) => queryParams.append('categories', c));
      }
      if (filters?.sortBy) queryParams.append('sortBy', filters.sortBy);
      if (filters?.page) queryParams.append('page', filters.page.toString());
      if (filters?.limit) queryParams.append('limit', filters.limit.toString());
      const queryString = queryParams.toString();
      const response = await api.get<HotelListResponse>(`/hotels${queryString ? `?${queryString}` : ''}`);
      return {
        hotels: response.data.hotels,
        meta: response.data.meta,
      };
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