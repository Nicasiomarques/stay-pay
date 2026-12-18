import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import type { HotelListResponse } from '@/types/api';

export interface HotelOption {
  id: number;
  name: string;
  location: string;
}

const PAGE_SIZE = 50; // backend maximum for GET /hotels
const MAX_PAGES = 20;

/** Every hotel as a lightweight option list (for selects and id → name lookups). */
export const useHotelOptions = (enabled = true) => {
  const query = useQuery({
    queryKey: ['hotels', 'options'],
    queryFn: async (): Promise<HotelOption[]> => {
      const options: HotelOption[] = [];
      let page = 1;
      let totalPages = 1;
      do {
        const response = await api.get<HotelListResponse>(`/hotels?page=${page}&limit=${PAGE_SIZE}`);
        response.data.hotels.forEach((h) => options.push({ id: h.id, name: h.name, location: h.location }));
        totalPages = response.data.meta?.totalPages ?? 1;
        page += 1;
      } while (page <= totalPages && page <= MAX_PAGES);
      return options.sort((a, b) => a.name.localeCompare(b.name, 'pt'));
    },
    enabled,
    staleTime: 10 * 60 * 1000,
  });

  const byId = useMemo(() => {
    const map = new Map<number, HotelOption>();
    query.data?.forEach((h) => map.set(h.id, h));
    return map;
  }, [query.data]);

  return { ...query, byId };
};
