import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { HotelFiltersState } from '@/types/hotel-filters';
import { HOTEL_CATEGORIES, RATING_OPTIONS, REVIEWS_OPTIONS, STATUS_OPTIONS } from '@/types/hotel-filters';

interface ActiveFilterChipsProps {
  filters: HotelFiltersState;
  onRemoveSearch: () => void;
  onRemoveCategory: (category: string) => void;
  onRemoveRating: () => void;
  onRemovePrice: () => void;
  onRemoveStatus: () => void;
  onRemoveOffers: () => void;
  onRemoveBundle: () => void;
  onRemoveAmenity: (amenity: string) => void;
  onRemoveMinReviews: () => void;
  onRemoveDates: () => void;
  onClearAll: () => void;
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(value);

const formatDate = (dateStr: string) => {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('pt-AO', { day: '2-digit', month: 'short', year: 'numeric' });
};

export function ActiveFilterChips({
  filters,
  onRemoveSearch,
  onRemoveCategory,
  onRemoveRating,
  onRemovePrice,
  onRemoveStatus,
  onRemoveOffers,
  onRemoveBundle,
  onRemoveAmenity,
  onRemoveMinReviews,
  onRemoveDates,
  onClearAll,
}: ActiveFilterChipsProps) {
  const chips: { label: string; onRemove: () => void }[] = [];

  if (filters.search) {
    chips.push({ label: `Pesquisa: "${filters.search}"`, onRemove: onRemoveSearch });
  }

  filters.categories.forEach((cat) => {
    const found = HOTEL_CATEGORIES.find((c) => c.value === cat);
    chips.push({ label: found?.label ?? cat, onRemove: () => onRemoveCategory(cat) });
  });

  if (filters.minRating > 0) {
    const found = RATING_OPTIONS.find((o) => Number(o.value) === filters.minRating);
    chips.push({ label: found?.label ?? `Rating ≥ ${filters.minRating}`, onRemove: onRemoveRating });
  }

  if (filters.priceMin || filters.priceMax) {
    const min = filters.priceMin ? formatCurrency(Number(filters.priceMin)) : '0';
    const max = filters.priceMax ? formatCurrency(Number(filters.priceMax)) : '∞';
    chips.push({ label: `${min} — ${max}`, onRemove: onRemovePrice });
  }

  if (filters.status !== 'all') {
    const found = STATUS_OPTIONS.find((o) => o.value === filters.status);
    chips.push({ label: found?.label ?? filters.status, onRemove: onRemoveStatus });
  }

  if (filters.hasOffers) {
    chips.push({ label: 'Com Ofertas', onRemove: onRemoveOffers });
  }

  if (filters.hasBundle) {
    chips.push({ label: 'Com Pacote', onRemove: onRemoveBundle });
  }

  filters.amenities.forEach((amenity) => {
    chips.push({ label: amenity, onRemove: () => onRemoveAmenity(amenity) });
  });

  if (filters.minReviews > 0) {
    const found = REVIEWS_OPTIONS.find((o) => Number(o.value) === filters.minReviews);
    chips.push({ label: found?.label ?? `Reviews ≥ ${filters.minReviews}`, onRemove: onRemoveMinReviews });
  }

  if (filters.checkIn) {
    const label = filters.checkOut
      ? `${formatDate(filters.checkIn)} — ${formatDate(filters.checkOut)}`
      : `Check-in: ${formatDate(filters.checkIn)}`;
    chips.push({ label, onRemove: onRemoveDates });
  } else if (filters.checkOut) {
    chips.push({ label: `Check-out: ${formatDate(filters.checkOut)}`, onRemove: onRemoveDates });
  }

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-1.5 px-4 py-2 border-b bg-gray-50/30">
      {chips.map((chip) => (
        <span
          key={chip.label}
          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
        >
          {chip.label}
          <button
            onClick={chip.onRemove}
            className="ml-0.5 hover:text-primary/70"
          >
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}
      <Button variant="ghost" size="sm" onClick={onClearAll} className="h-7 text-xs text-muted-foreground ml-1">
        Limpar tudo
      </Button>
    </div>
  );
}