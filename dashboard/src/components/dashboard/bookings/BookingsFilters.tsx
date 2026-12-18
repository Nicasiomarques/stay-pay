import { SearchInput } from '@/components/ui/search-input';
import { SelectWithSearch } from '@/components/ui/select-with-search';
import { Label } from '@/components/ui/label';
import type { HotelOption } from '@/hooks/useHotelOptions';
import type { BookingStatus } from '@/types/api';
import { BOOKING_STATUSES, BOOKING_STATUS_LABELS } from './bookingMeta';

export const selectClassName =
  'h-10 w-full rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2';

interface BookingsFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  status: BookingStatus | '';
  onStatusChange: (value: BookingStatus | '') => void;
  /** Only provided for SUPERUSER; hotel admins are always scoped to their own hotel. */
  hotelFilter?: {
    value: number | undefined;
    onChange: (value: number | undefined) => void;
    options: HotelOption[];
    loading: boolean;
  };
}

export function BookingsFilters({ search, onSearchChange, status, onStatusChange, hotelFilter }: BookingsFiltersProps) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <div className="space-y-1.5">
        <Label htmlFor="bookings-search">Pesquisar</Label>
        <SearchInput
          id="bookings-search"
          value={search}
          onChange={onSearchChange}
          placeholder="Código, nome ou email do hóspede"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="bookings-status">Estado</Label>
        <select
          id="bookings-status"
          className={selectClassName}
          value={status}
          onChange={(e) => onStatusChange(e.target.value as BookingStatus | '')}
        >
          <option value="">Todos os estados</option>
          {BOOKING_STATUSES.map((s) => (
            <option key={s} value={s}>{BOOKING_STATUS_LABELS[s]}</option>
          ))}
        </select>
      </div>
      {hotelFilter && (
        <div className="space-y-1.5">
          <Label>Hotel</Label>
          <SelectWithSearch
            value={hotelFilter.value ? String(hotelFilter.value) : ''}
            onChange={(v) => hotelFilter.onChange(v ? Number(v) : undefined)}
            options={hotelFilter.options.map((h) => ({ value: String(h.id), label: h.name }))}
            placeholder={hotelFilter.loading ? 'A carregar hotéis...' : 'Todos os hotéis'}
            emptyMessage="Nenhum hotel encontrado"
          />
        </div>
      )}
    </div>
  );
}
