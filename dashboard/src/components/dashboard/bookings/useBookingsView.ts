import { useEffect, useMemo, useState } from 'react';
import { useDebounce } from '@/hooks/useDebounce';
import type { Booking } from '@/types/api';

export const BOOKINGS_PER_PAGE = 10;

function matchesSearch(booking: Booking, term: string): boolean {
  const haystack = [
    booking.confirmationCode,
    booking.guestName,
    booking.guestEmail,
    booking.user?.name,
    booking.user?.email,
    String(booking.id),
  ];
  return haystack.some((value) => value?.toLowerCase().includes(term));
}

/** Client-side search + pagination over the (server-filtered) booking list. */
export function useBookingsView(bookings: Booking[], resetKey: string) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 250);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, resetKey]);

  const filtered = useMemo(() => {
    const term = debouncedSearch.trim().toLowerCase();
    if (!term) return bookings;
    return bookings.filter((b) => matchesSearch(b, term));
  }, [bookings, debouncedSearch]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / BOOKINGS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * BOOKINGS_PER_PAGE, currentPage * BOOKINGS_PER_PAGE);

  return { search, setSearch, page: currentPage, setPage, totalPages, filtered, pageItems };
}
