import { useState, useMemo, useEffect } from 'react';
import { Hotel } from '@/types/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { SearchInput } from '@/components/ui/search-input';
import { MultiSelect } from '@/components/ui/multi-select';
import { SelectWithSearch } from '@/components/ui/select-with-search';
import { TableSkeleton, TablePagination } from '@/components/ui/table-skeleton';
import { Input } from '@/components/ui/input';
import { Pencil, Trash2, MapPin, Star, DollarSign, Image as ImageIcon, Plus, Search, LayoutGrid, Table2, SlidersHorizontal } from 'lucide-react';

interface HotelsTableProps {
  hotels: Hotel[];
  onEdit: (hotel: Hotel) => void;
  onDelete: (hotel: Hotel) => void;
  onView: (hotel: Hotel) => void;
  onCreate?: () => void;
  isLoading?: boolean;
}

const CATEGORIES = [
  { value: 'hotel', label: 'Hotel' },
  { value: 'pensao', label: 'Pensão' },
  { value: 'luxury', label: 'Luxo' },
  { value: 'resort', label: 'Resort' },
  { value: 'inn', label: 'Pousada' },
  { value: 'budget', label: 'Econômico' },
  { value: 'boutique', label: 'Boutique' },
  { value: 'business', label: 'Negócios' },
];

const ITEMS_PER_PAGE = 10;

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA' }).format(value);
};

const formatPriceRange = (hotel: Hotel) => {
  const minPrice = hotel.minPrice ?? hotel.price;
  const maxPrice = hotel.maxPrice ?? hotel.price;

  if (maxPrice <= minPrice) {
    return formatCurrency(minPrice);
  }

  return `${formatCurrency(minPrice)} — ${formatCurrency(maxPrice)}`;
};

const getHotelCategories = (hotel: Hotel): string[] => {
  if (hotel.categories && hotel.categories.length > 0) {
    return hotel.categories;
  }
  if (hotel.category) {
    return [hotel.category];
  }
  return ['hotel'];
};

const categoryColors: Record<string, string> = {
  hotel: 'bg-blue-100 text-blue-700',
  pensao: 'bg-pink-100 text-pink-700',
  luxury: 'bg-amber-100 text-amber-700',
  resort: 'bg-emerald-100 text-emerald-700',
  inn: 'bg-orange-100 text-orange-700',
  budget: 'bg-slate-100 text-slate-700',
  boutique: 'bg-rose-100 text-rose-700',
  business: 'bg-cyan-100 text-cyan-700',
};

const getCategoryColor = (category: string): string => {
  return categoryColors[category.toLowerCase()] || 'bg-gray-100 text-gray-700';
};

export function HotelsTable({ 
  hotels, 
  onEdit, 
  onDelete, 
  onView, 
  onCreate,
  isLoading = false 
}: HotelsTableProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string[]>([]);
  const [ratingFilter, setRatingFilter] = useState(0);
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [sortBy, setSortBy] = useState<'name' | 'location' | 'rating' | 'price' | 'reviews'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [expandedCategories, setExpandedCategories] = useState<Set<number>>(new Set());

  const toggleCategories = (hotelId: number) => {
    setExpandedCategories(prev => {
      const next = new Set(prev);
      if (next.has(hotelId)) {
        next.delete(hotelId);
      } else {
        next.add(hotelId);
      }
      return next;
    });
  };

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, categoryFilter, ratingFilter, priceMin, priceMax, statusFilter, dateFrom, dateTo]);

  // Filter and sort hotels
  const filteredHotels = useMemo(() => {
    let result = [...hotels];

    // Search filter
    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter(hotel => 
        hotel.name.toLowerCase().includes(searchLower) ||
        hotel.location.toLowerCase().includes(searchLower)
      );
    }

    // Category filter
    if (categoryFilter.length > 0) {
      result = result.filter(hotel => {
        const cats = getHotelCategories(hotel).map(c => c.toLowerCase());
        return categoryFilter.some(cf => cats.includes(cf));
      });
    }

    // Minimum rating filter
    if (ratingFilter > 0) {
      result = result.filter(hotel => hotel.rating >= ratingFilter);
    }

    // Price range filter - hotels where price range intersects with filter range
    if (priceMin) {
      const min = parseFloat(priceMin);
      if (!isNaN(min)) result = result.filter(hotel => {
        const hotelMin = hotel.minPrice ?? hotel.price;
        const hotelMax = hotel.maxPrice ?? hotel.price;
        return hotelMax >= min;
      });
    }
    if (priceMax) {
      const max = parseFloat(priceMax);
      if (!isNaN(max)) result = result.filter(hotel => {
        const hotelMin = hotel.minPrice ?? hotel.price;
        const hotelMax = hotel.maxPrice ?? hotel.price;
        return hotelMin <= max;
      });
    }

    // Status filter
    if (statusFilter !== 'all') {
      result = result.filter(hotel =>
        statusFilter === 'active' ? hotel.isActive !== false : hotel.isActive === false
      );
    }

    // Date range filter (createdAt)
    if (dateFrom) {
      const from = new Date(dateFrom);
      result = result.filter(hotel => hotel.createdAt && new Date(hotel.createdAt) >= from);
    }
    if (dateTo) {
      const to = new Date(dateTo);
      to.setHours(23, 59, 59, 999);
      result = result.filter(hotel => hotel.createdAt && new Date(hotel.createdAt) <= to);
    }

    // Sort
    result.sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'name') comparison = a.name.localeCompare(b.name);
      if (sortBy === 'location') comparison = a.location.localeCompare(b.location);
      if (sortBy === 'rating') comparison = a.rating - b.rating;
      if (sortBy === 'price') comparison = (a.minPrice ?? a.price) - (b.minPrice ?? b.price);
      if (sortBy === 'reviews') comparison = a.reviews - b.reviews;
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [hotels, search, categoryFilter, ratingFilter, priceMin, priceMax, statusFilter, dateFrom, dateTo, sortBy, sortOrder]);

  // Paginate
  const totalPages = Math.ceil(filteredHotels.length / ITEMS_PER_PAGE);
  const paginatedHotels = filteredHotels.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handleSort = (column: 'name' | 'location' | 'rating' | 'price') => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
  };

  const SortIcon = ({ column }: { column: 'name' | 'location' | 'rating' | 'price' }) => {
    if (sortBy !== column) return null;
    return sortOrder === 'asc' ? ' ↑' : ' ↓';
  };

  // Loading state
  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-0">
          {viewMode === 'table' ? (
            <TableSkeleton rows={8} columns={6} />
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

  // Empty state with action
  if (hotels.length === 0) {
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

  const hasActiveFilters = search || categoryFilter.length > 0 || ratingFilter > 0 || priceMin || priceMax || statusFilter !== 'all' || dateFrom || dateTo;

  const clearFilters = () => {
    setSearch('');
    setCategoryFilter([]);
    setRatingFilter(0);
    setPriceMin('');
    setPriceMax('');
    setStatusFilter('all');
    setDateFrom('');
    setDateTo('');
  };

  // No results after filtering
  if (filteredHotels.length === 0) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col items-center justify-center py-8">
            <Search className="h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900">Nenhum resultado encontrado</h3>
            <p className="text-gray-500 mt-1">Tente ajustar os filtros de busca.</p>
            <div className="flex gap-2 mt-4">
              {hasActiveFilters && (
                <Button variant="outline" onClick={clearFilters}>
                  Limpar todos os filtros
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-0">
        {/* Filters */}
        <div className="space-y-3 p-4 border-b bg-gray-50/50">
          {/* Row 1: Search, Category, View toggle */}
          <div className="flex flex-wrap gap-4 items-start">
            <div className="flex-1 min-w-[200px] max-w-md">
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Buscar por nome ou localização..."
              />
            </div>
            <div className="w-56">
              <MultiSelect
                values={categoryFilter}
                onChange={setCategoryFilter}
                options={CATEGORIES}
                placeholder="Categorias"
                emptyMessage="Nenhuma categoria"
                allLabel="Todas as categorias"
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowMoreFilters(!showMoreFilters)}
              className={showMoreFilters ? 'border-primary text-primary' : ''}
            >
              <SlidersHorizontal className="h-4 w-4 mr-2" />
              Filtros
            </Button>
            {hasActiveFilters && (
              <Button variant="ghost" onClick={clearFilters} size="sm" className="text-muted-foreground">
                Limpar filtros
              </Button>
            )}
            <div className="flex items-center gap-1 ml-auto border rounded-lg p-0.5 bg-background">
              <Button
                size="sm"
                variant={viewMode === 'table' ? 'secondary' : 'ghost'}
                onClick={() => setViewMode('table')}
                className="h-8 w-8 p-0"
              >
                <Table2 className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                onClick={() => setViewMode('grid')}
                className="h-8 w-8 p-0"
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Row 2: Extra filters (collapsible) */}
          {showMoreFilters && (
            <div className="flex flex-wrap gap-4 pt-2 border-t border-gray-200">
              <div className="w-40">
                <SelectWithSearch
                  value={String(ratingFilter)}
                  onChange={(v) => setRatingFilter(Number(v))}
                  options={[
                    { value: '0', label: 'Qualquer rating' },
                    { value: '3', label: 'Mín. 3 estrelas' },
                    { value: '4', label: 'Mín. 4 estrelas' },
                    { value: '4.5', label: 'Mín. 4.5 estrelas' },
                    { value: '5', label: 'Mín. 5 estrelas' },
                  ]}
                  placeholder="Rating mínimo"
                  emptyMessage="Sem opções"
                />
              </div>
              <div className="flex items-center gap-2">
                <div className="relative w-28">
                  <DollarSign className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="number"
                    min={0}
                    value={priceMin}
                    onChange={(e) => setPriceMin(e.target.value)}
                    placeholder="Preço min"
                    className="pl-8 h-10"
                  />
                </div>
                <span className="text-muted-foreground text-sm">—</span>
                <div className="relative w-28">
                  <DollarSign className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="number"
                    min={0}
                    value={priceMax}
                    onChange={(e) => setPriceMax(e.target.value)}
                    placeholder="Preço max"
                    className="pl-8 h-10"
                  />
                </div>
              </div>
              <div className="w-40">
                <SelectWithSearch
                  value={statusFilter}
                  onChange={(v) => setStatusFilter(v as 'all' | 'active' | 'inactive')}
                  options={[
                    { value: 'all', label: 'Todos os estados' },
                    { value: 'active', label: 'Ativos' },
                    { value: 'inactive', label: 'Inativos' },
                  ]}
                  placeholder="Estado"
                  emptyMessage="Sem opções"
                />
              </div>
              <div className="flex items-center gap-2">
                <div>
                  <Input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="w-36 h-10"
                  />
                </div>
                <span className="text-muted-foreground text-sm">—</span>
                <div>
                  <Input
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="w-36 h-10"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Results info */}
        <div className="px-4 py-2 text-sm text-muted-foreground border-b">
          Mostrando {paginatedHotels.length} de {filteredHotels.length} hotels
        </div>

        {viewMode === 'table' ? (
          <>
            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="px-6 py-3 text-left">
                      <button
                        onClick={() => handleSort('name')}
                        className="text-xs font-medium text-gray-500 uppercase tracking-wider hover:text-gray-700 flex items-center gap-1"
                      >
                        Nome <SortIcon column="name" />
                      </button>
                    </th>
                     <th className="px-6 py-3 text-left">
                       <button
                         onClick={() => handleSort('location')}
                         className="text-xs font-medium text-gray-500 uppercase tracking-wider hover:text-gray-700 flex items-center gap-1"
                       >
                         Localização <SortIcon column="location" />
                       </button>
                     </th>
                     <th className="px-6 py-3 text-left">
                       <button
                         onClick={() => handleSort('price')}
                         className="text-xs font-medium text-gray-500 uppercase tracking-wider hover:text-gray-700 flex items-center gap-1"
                       >
                         Preço <SortIcon column="price" />
                       </button>
                     </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Categoria
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {paginatedHotels.map((hotel) => (
                    <tr 
                      key={hotel.id} 
                      className="hover:bg-gray-50 group cursor-pointer"
                      onClick={() => onView(hotel)}
                    >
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
                               <span className="text-xs text-gray-500">
                                 {hotel.amenities?.slice(0, 2).join(' • ')}
                               </span>
                             </div>
                           </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div 
                          className="flex items-center text-sm text-gray-600 cursor-pointer hover:text-primary"
                          onClick={() => onView(hotel)}
                        >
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
                                   <span
                                     key={i}
                                     className={`inline-flex px-2 py-0.5 text-xs font-medium rounded-full capitalize ${getCategoryColor(cat)}`}
                                   >
                                     {cat}
                                   </span>
                                 ))}
                                 {remaining > 0 && (
                                   <button
                                     onClick={(e) => {
                                       e.stopPropagation();
                                       toggleCategories(hotel.id);
                                     }}
                                     className="inline-flex px-2 py-0.5 text-xs font-medium rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors cursor-pointer"
                                   >
                                     +{remaining}
                                   </button>
                                 )}
                               </>
                             );
                           })()}
                         </div>
                       </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              onEdit(hotel);
                            }}
                            className="hover:bg-primary/10"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDelete(hotel);
                            }}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <>
            {/* Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
              {paginatedHotels.map((hotel) => (
                <div
                  key={hotel.id}
                  className="group relative bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => onView(hotel)}
                >
                  <div className="relative h-44 bg-gray-100">
                    {hotel.images && hotel.images.length > 0 ? (
                      <img src={hotel.images[0]} alt={hotel.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full flex items-center justify-center">
                        <ImageIcon className="h-10 w-10 text-gray-300" />
                      </div>
                    )}
                     <span className={`absolute top-2 left-2 px-2 py-0.5 text-xs font-medium rounded-full bg-white/90 shadow-sm capitalize ${getCategoryColor(hotel.category || 'hotel')}`}>
                       {hotel.category || 'Hotel'}
                     </span>
                    <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEdit(hotel);
                        }}
                        className="h-8 w-8 p-0 bg-white/90 hover:bg-white shadow-sm"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDelete(hotel);
                        }}
                        className="h-8 w-8 p-0 bg-white/90 hover:bg-white shadow-sm text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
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
                          <span
                            key={amenity}
                            className="px-2 py-0.5 text-xs bg-gray-100 text-gray-600 rounded-full"
                          >
                            {amenity}
                          </span>
                        ))}
                        {hotel.amenities.length > 3 && (
                          <span className="px-2 py-0.5 text-xs text-gray-400">
                            +{hotel.amenities.length - 3}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Pagination */}
        <TablePagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </CardContent>
    </Card>
  );
}