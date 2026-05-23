import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { Room } from '@/types/api';

export const useRooms = (hotelId: number) => {
  return useQuery({
    queryKey: ['rooms', hotelId],
    queryFn: async () => {
      const response = await api.get<Room[]>(`/hotels/${hotelId}/rooms`);
      return response.data;
    },
    enabled: !!hotelId,
  });
};

export const useRoom = (hotelId: number, roomId: number) => {
  return useQuery({
    queryKey: ['room', hotelId, roomId],
    queryFn: async () => {
      const response = await api.get<Room>(`/hotels/${hotelId}/rooms/${roomId}`);
      return response.data;
    },
    enabled: !!hotelId && !!roomId,
  });
};

interface CreateRoomDto {
  type: string;
  price: number;
  capacity: number;
}

interface UpdateRoomDto {
  type?: string;
  price?: number;
  capacity?: number;
}

export const useCreateRoom = (hotelId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateRoomDto) => {
      const response = await api.post<Room>(`/hotels/${hotelId}/rooms`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rooms', hotelId] });
    },
  });
};

export const useUpdateRoom = (hotelId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ roomId, data }: { roomId: number; data: UpdateRoomDto }) => {
      const response = await api.patch<Room>(`/hotels/${hotelId}/rooms/${roomId}`, data);
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['rooms', hotelId] });
      queryClient.invalidateQueries({ queryKey: ['room', hotelId, variables.roomId] });
    },
  });
};

export const useDeleteRoom = (hotelId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (roomId: number) => {
      await api.delete(`/hotels/${hotelId}/rooms/${roomId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rooms', hotelId] });
    },
  });
};
