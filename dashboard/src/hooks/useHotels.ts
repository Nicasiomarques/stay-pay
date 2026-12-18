import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import api from '@/lib/api';
import type { Hotel, HotelListResponse, HotelDetailResponse, Offer } from '@/types/api';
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
    placeholderData: keepPreviousData,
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

/** Offer as the backend accepts it (`OfferInputDto`): server computes ids and final prices. */
interface OfferInput {
  title: string;
  description?: string;
  originalPrice: number;
  discountType: 'PERCENTAGE' | 'FIXED';
  /** Percentage (0-100) for PERCENTAGE offers, AOA amount for FIXED offers. */
  discountValue: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  services: { name: string; price: number }[];
}

/** What the hotel form may write. rating/reviewCount are server-managed (from reviews). */
interface HotelWriteInput {
  name?: string;
  description?: string;
  location?: string;
  images?: string[];
  categories?: string[];
  offers?: Offer[];
}

const toOfferInput = (offer: Offer): OfferInput => {
  const discountType = offer.discountType ?? 'PERCENTAGE';
  return {
    title: offer.title,
    ...(offer.description ? { description: offer.description } : {}),
    originalPrice: Number(offer.originalPrice) || 0,
    discountType,
    // discountValue already is the % (PERCENTAGE) or the AOA amount (FIXED), as the API returns it.
    discountValue: Number(offer.discountValue) || 0,
    startDate: offer.startDate,
    endDate: offer.endDate,
    isActive: offer.isActive ?? true,
    services: (offer.services ?? []).map((s) =>
      typeof s === 'string' ? { name: s, price: 0 } : { name: s.name, price: Number(s.price) || 0 },
    ),
  };
};

/** Whitelists the fields the backend DTO accepts (it rejects unknown fields with 400). */
const toHotelPayload = (data: HotelWriteInput) => ({
  ...(data.name !== undefined && { name: data.name }),
  ...(data.description !== undefined && { description: data.description }),
  ...(data.location !== undefined && { location: data.location }),
  ...(data.images !== undefined && { images: data.images.filter(Boolean) }),
  ...(data.categories !== undefined && { categories: data.categories }),
  ...(data.offers !== undefined && { offers: data.offers.map(toOfferInput) }),
});

export const useCreateHotel = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: HotelWriteInput) => {
      const response = await api.post<Hotel>('/hotels', toHotelPayload(data));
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
    mutationFn: async ({ id, data }: { id: number; data: HotelWriteInput }) => {
      const response = await api.patch<Hotel>(`/hotels/${id}`, toHotelPayload(data));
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