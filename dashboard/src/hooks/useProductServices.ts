import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { ProductService } from '@/types/api';

export const useProductServices = (hotelId: number) => {
  return useQuery({
    queryKey: ['product-services', hotelId],
    queryFn: async () => {
      const response = await api.get<ProductService[]>(`/hotels/${hotelId}/product-services`);
      return response.data;
    },
    enabled: !!hotelId,
  });
};

interface CreateProductServiceDto {
  name: string;
  imageUrl?: string;
}

interface UpdateProductServiceDto {
  name?: string;
  imageUrl?: string;
}

export const useCreateProductService = (hotelId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateProductServiceDto) => {
      const response = await api.post<ProductService>(`/hotels/${hotelId}/product-services`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-services', hotelId] });
    },
  });
};

export const useUpdateProductService = (hotelId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: UpdateProductServiceDto }) => {
      const response = await api.patch<ProductService>(`/hotels/${hotelId}/product-services/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-services', hotelId] });
    },
  });
};

export const useDeleteProductService = (hotelId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/hotels/${hotelId}/product-services/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-services', hotelId] });
    },
  });
};
