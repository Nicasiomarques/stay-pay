import { Hotel } from '@/types/api';
import { getHotelCategories, getCategoryColor, type SortBy } from '@/types/hotel-filters';
import { HotelsFilters } from '@/components/dashboard/filters/HotelsFilters';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { TablePagination } from '@/components/ui/table-skeleton';
import { Pencil, Trash2, MapPin, Star, DollarSign, Image as ImageIcon, Plus, Search, Loader2 } from 'lucide-react';
import { formatPriceRange } from '@/lib/format';
import type { HotelFiltersState, HotelFiltersAction, ViewMode } from '@/types/hotel-filters';

interface HotelsTableProps {
  hotels: Hotel[];
  isLoading: boolean;
  totalResults: number;
  totalPages: number;
  currentPage: number;
  filters: HotelFiltersState;
  dispatch: React.Dispatch<HotelFiltersAction>;
  sortBy: SortBy;
  sortOrder: 'asc' | 'desc';
  handleSort: (column: SortBy) => void;
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  showMoreFilters: boolean;
  setShowMoreFilters: (show: boolean) => void;
  hasActiveFilters: boolean;
  activeFilterCount: number;
  clearFilters: () => void;
  expandedCategories: Set<number>;
  toggleCategories: (hotelId: number) => void;
  allAmenities: { value: string; label: string }[];
  onEdit: (hotel: Hotel) => void;
  onDelete: (hotel: Hotel) => void;
  onView: (hotel: Hotel) => void;
  onCreate?: () => void;
}

export function HotelsTable({
  hotels,
  isLoading,
  totalResults,
  totalPages,
  currentPage,
  filters,
  dispatch,
  sortBy,
  sortOrder,
  handleSort,
  viewMode,
  setViewMode,
  showMoreFilters,
  setShowMoreFilters,
  hasActiveFilters,
  activeFilterCount,
  clearFilters,
  expandedCategories,
  toggleCategories,
  allAmenities,
  onEdit,
  onDelete,
  onView,
  onCreate,
}: HotelsTableProps) {
  const SortIcon = ({ column }: { column: SortBy }) => {
    if (sortBy !== column) return null;
    return sortOrder === 'asc' ? ' ↑' : ' ↓';
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-0">
          {viewMode === 'table' ? (
            <div className="space-y-4 p-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-16 bg-gray-200 animate-pulse rounded-lg" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-72 bg-gray-200 animate-pulse rounded-xl" />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  if (hotels.length === 0 && !hasActiveFilters) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-12">
            <div className="mx-auto h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <ImageIcon className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Nenhum hotel encontrado</h3>
            <p className="text-gray-500 mt-1 mb-6">Comece adicionando hotéis à plataforma.</p>
            {onCreate && (
              <Button onClick={onCreate} className="gap-2">
                <Plus className="h-4 w-4" />
                Adicionar Primeiro Hotel
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (hotels.length === 0) {
    return (
      <Card>
        <CardContent className="p-0">
          <HotelsFilters
            filters={filters}
            dispatch={dispatch}
            showMoreFilters={showMoreFilters}
            onToggleMoreFilters={() => setShowMoreFilters(!showMoreFilters)}
            hasActiveFilters={hasActiveFilters}
            activeFilterCount={activeFilterCount}
            onClearFilters={clearFilters}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            allAmenities={allAmenities}
          />
          <div className="flex flex-col items-center justify-center py-8 px-6">
            <Search className="h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900">Nenhum resultado encontrado</h3>
            <p className="text-gray-500 mt-1">Tente ajustar os filtros de busca.</p>
            {hasActiveFilters && (
              <Button variant="outline" onClick={clearFilters} className="mt-4">
                Limpar todos os filtros
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-0">
        <HotelsFilters
          filters={filters}
          dispatch={dispatch}
          showMoreFilters={showMoreFilters}
          onToggleMoreFilters={() => setShowMoreFilters(!showMoreFilters)}
          hasActiveFilters={hasActiveFilters}
          activeFilterCount={activeFilterCount}
          onClearFilters={clearFilters}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          allAmenities={allAmenities}
        />

        <div className="px-4 py-2 text-sm text-muted-foreground border-b">
          A mostrar {hotels.length} de {totalResults} hotéis
          {isLoading && <Loader2 className="h-3 w-3 ml-2 inline-block animate-spin" />}
        </div>

        {viewMode === 'table' ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="px-6 py-3 text-left">
                    <button onClick={() => handleSort('name')} className="text-xs font-medium text-gray-500 uppercase tracking-wider hover:text-gray-700 flex items-center gap-1">
                      Nome <SortIcon column="name" />
                    </button>
                  </th>
                  <th className="px-6 py-3 text-left">
                    <button onClick={() => handleSort('location')} className="text-xs font-medium text-gray-500 uppercase tracking-wider hover:text-gray-700 flex items-center gap-1">
                      Localização <SortIcon column="location" />
                    </button>
                  </th>
                  <th className="px-6 py-3 text-left">
                    <button onClick={() => handleSort('price')} className="text-xs font-medium text-gray-500 uppercase tracking-wider hover:text-gray-700 flex items-center gap-1">
                      Preço <SortIcon column="price" />
                    </button>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Categoria</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {hotels.map((hotel) => (
                  <tr key={hotel.id} className="hover:bg-gray-50 group cursor-pointer" onClick={() => onView(hotel)}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="flex-shrink-0 h-12 w-12 bg-primary/10 rounded-lg flex items-center justify-center overflow-hidden">
                          {hotel.images && hotel.images.length > 0 ? (
                            <img src={hotel.images[0]} alt={hotel.name} className="h-full w-full object-cover" />
                          ) : (
                            <ImageIcon className="h-6 w-6 text-primary" />
                          )}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">{hotel.name}</div>
                          <div className="flex items-center gap-1 mt-0.5">
                            <Star className="h-3.5 w-3.5 text-yellow-400 fill-yellow-400" />
                            <span className="text-xs font-medium text-gray-700">{hotel.rating}</span>
                            <span className="text-xs text-gray-400">•</span>
                            <span className="text-xs text-gray-500">{hotel.amenities?.slice(0, 2).join(' • ')}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-gray-600 cursor-pointer hover:text-primary" onClick={() => onView(hotel)}>
                        <MapPin className="h-4 w-4 mr-2 text-gray-400" />
                        {hotel.location}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-gray-600">
                        <DollarSign className="h-4 w-4 mr-1 text-green-600" />
                        {formatPriceRange(hotel)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1 items-center">
                        {(() => {
                          const categories = getHotelCategories(hotel);
                          const isExpanded = expandedCategories.has(hotel.id);
                          const visibleCount = isExpanded ? categories.length : Math.min(3, categories.length);
                          const remaining = categories.length - visibleCount;
                          return (
                            <>
                              {categories.slice(0, visibleCount).map((cat, i) => (
                                <span key={i} className={`inline-flex px-2 py-0.5 text-xs font-medium rounded-full capitalize ${getCategoryColor(cat)}`}>{cat}</span>
                              ))}
                              {remaining > 0 && (
                                <button onClick={(e) => { e.stopPropagation(); toggleCategories(hotel.id); }} className="inline-flex px-2 py-0.5 text-xs font-medium rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors cursor-pointer">+{remaining}</button>
                              )}
                            </>
                          );
                        })()}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 group-focus-within:opacity-100 transition-opacity">
                        <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); onEdit(hotel); }} className="hover:bg-primary/10" aria-label={`Editar ${hotel.name}`}><Pencil className="h-4 w-4" aria-hidden="true" /></Button>
                        <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); onDelete(hotel); }} className="text-red-600 hover:text-red-700 hover:bg-red-50" aria-label={`Remover ${hotel.name}`}><Trash2 className="h-4 w-4" aria-hidden="true" /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
            {hotels.map((hotel) => (
              <div key={hotel.id} className="group relative bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow cursor-pointer" onClick={() => onView(hotel)}>
                <div className="relative h-44 bg-gray-100">
                  {hotel.images && hotel.images.length > 0 ? (
                    <img src={hotel.images[0]} alt={hotel.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full flex items-center justify-center"><ImageIcon className="h-10 w-10 text-gray-300" /></div>
                  )}
                  <div className="absolute top-2 left-2 flex gap-1">
                    {getHotelCategories(hotel).slice(0, 2).map((cat, i) => (
                      <span key={i} className={`px-2 py-0.5 text-xs font-medium rounded-full bg-white/90 shadow-sm capitalize ${getCategoryColor(cat)}`}>{cat}</span>
                    ))}
                    {getHotelCategories(hotel).length > 2 && (
                      <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-white/90 shadow-sm text-gray-600">+{getHotelCategories(hotel).length - 2}</span>
                    )}
                  </div>
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 group-focus-within:opacity-100 transition-opacity">
                    <Button size="sm" variant="secondary" onClick={(e) => { e.stopPropagation(); onEdit(hotel); }} className="h-8 w-8 p-0 bg-white/90 hover:bg-white shadow-sm" aria-label={`Editar ${hotel.name}`}><Pencil className="h-4 w-4" aria-hidden="true" /></Button>
                    <Button size="sm" variant="secondary" onClick={(e) => { e.stopPropagation(); onDelete(hotel); }} className="h-8 w-8 p-0 bg-white/90 hover:bg-white shadow-sm text-red-600" aria-label={`Remover ${hotel.name}`}><Trash2 className="h-4 w-4" aria-hidden="true" /></Button>
                  </div>
                </div>
                <div className="p-4 space-y-2">
                  <h3 className="font-semibold text-gray-900 truncate">{hotel.name}</h3>
                  <div className="flex items-center text-sm text-gray-500">
                    <MapPin className="h-3.5 w-3.5 mr-1 text-gray-400 flex-shrink-0" />
                    <span className="truncate">{hotel.location}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Star className="h-4 w-4 text-yellow-400 mr-1" />
                      <span className="text-sm font-medium text-gray-900">{hotel.rating}</span>
                    </div>
                    <div className="flex items-center text-sm font-semibold text-green-600">
                      <DollarSign className="h-4 w-4 mr-0.5" />
                      {formatPriceRange(hotel)}
                    </div>
                  </div>
                  {hotel.amenities && hotel.amenities.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {hotel.amenities.slice(0, 3).map((amenity) => (
                        <span key={amenity} className="px-2 py-0.5 text-xs bg-gray-100 text-gray-600 rounded-full">{amenity}</span>
                      ))}
                      {hotel.amenities.length > 3 && (
                        <span className="px-2 py-0.5 text-xs text-gray-400">+{hotel.amenities.length - 3}</span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <TablePagination currentPage={currentPage} totalPages={totalPages} onPageChange={(p) => dispatch({ type: 'SET_PAGE', payload: p })} />
      </CardContent>
    </Card>
  );
}