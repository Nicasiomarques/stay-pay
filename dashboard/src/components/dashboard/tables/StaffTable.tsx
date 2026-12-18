import { useState, useMemo } from 'react';
import { Staff } from '@/types/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { SearchInput } from '@/components/ui/search-input';
import { TableSkeleton, TablePagination } from '@/components/ui/table-skeleton';
import { Pencil, Trash2, Mail, Phone, User, Plus, Search } from 'lucide-react';

interface StaffTableProps {
  staff: Staff[];
  onEdit: (staff: Staff) => void;
  onDelete: (staff: Staff) => void;
  onCreate?: () => void;
  isLoading?: boolean;
}

const ITEMS_PER_PAGE = 10;

export function StaffTable({ staff, onEdit, onDelete, onCreate, isLoading = false }: StaffTableProps) {
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState<'name' | 'position' | 'email'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Changing the search always goes back to the first page
  const handleSearchChange = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  // Filter and sort staff
  const filteredStaff = useMemo(() => {
    let result = [...staff];

    // Search filter
    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter(member => 
        member.name.toLowerCase().includes(searchLower) ||
        member.email.toLowerCase().includes(searchLower) ||
        member.position.toLowerCase().includes(searchLower)
      );
    }

    // Sort
    result.sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'name') comparison = a.name.localeCompare(b.name);
      if (sortBy === 'position') comparison = a.position.localeCompare(b.position);
      if (sortBy === 'email') comparison = a.email.localeCompare(b.email);
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [staff, search, sortBy, sortOrder]);

  // Paginate
  const totalPages = Math.ceil(filteredStaff.length / ITEMS_PER_PAGE);
  const paginatedStaff = filteredStaff.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handleSort = (column: 'name' | 'position' | 'email') => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
  };

  const sortIndicator = (column: 'name' | 'position' | 'email') => {
    if (sortBy !== column) return null;
    return sortOrder === 'asc' ? ' ↑' : ' ↓';
  };

  // Loading state
  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-0">
          <TableSkeleton rows={6} columns={5} />
        </CardContent>
      </Card>
    );
  }

  // Empty state
  if (staff.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-12">
            <div className="mx-auto h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <User className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Nenhum funcionário encontrado</h3>
            <p className="text-gray-500 mt-1 mb-6">Comece por adicionar membros à sua equipa.</p>
            {onCreate && (
              <Button onClick={onCreate} className="gap-2">
                <Plus className="h-4 w-4" />
                Adicionar Primeiro Funcionário
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  // No results after filtering
  if (filteredStaff.length === 0) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col items-center justify-center py-8">
            <Search className="h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900">Nenhum resultado encontrado</h3>
            <p className="text-gray-500 mt-1">Tente ajustar os filtros de busca.</p>
            {search && (
              <Button variant="outline" onClick={() => handleSearchChange('')} className="mt-4">
                Limpar busca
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
        {/* Search Filter */}
        <div className="flex flex-wrap gap-4 p-4 border-b bg-gray-50/50">
          <div className="flex-1 min-w-[200px] max-w-md">
            <SearchInput
              value={search}
              onChange={handleSearchChange}
              placeholder="Pesquisar por nome, email ou cargo..."
              aria-label="Pesquisar funcionários"
            />
          </div>
          {search && (
            <Button 
              variant="ghost" 
              onClick={() => handleSearchChange('')}
              className="text-muted-foreground"
            >
              Limpar
            </Button>
          )}
        </div>

        {/* Results info */}
        <div className="px-4 py-2 text-sm text-muted-foreground border-b">
          A mostrar {paginatedStaff.length} de {filteredStaff.length} funcionários
        </div>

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
                    Nome {sortIndicator('name')}
                  </button>
                </th>
                <th className="px-6 py-3 text-left">
                  <button
                    onClick={() => handleSort('position')}
                    className="text-xs font-medium text-gray-500 uppercase tracking-wider hover:text-gray-700 flex items-center gap-1"
                  >
                    Cargo {sortIndicator('position')}
                  </button>
                </th>
                <th className="px-6 py-3 text-left">
                  <button
                    onClick={() => handleSort('email')}
                    className="text-xs font-medium text-gray-500 uppercase tracking-wider hover:text-gray-700 flex items-center gap-1"
                  >
                    Email {sortIndicator('email')}
                  </button>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Telefone
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {paginatedStaff.map((member) => (
                <tr key={member.id} className="hover:bg-gray-50 group">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="shrink-0 h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center">
                        <User className="h-5 w-5 text-primary" />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{member.name}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {member.position}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-600">
                      <Mail className="h-4 w-4 mr-2 text-gray-400" />
                      {member.email}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {member.phone ? (
                      <div className="flex items-center text-sm text-gray-600">
                        <Phone className="h-4 w-4 mr-2 text-gray-400" />
                        {member.phone}
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                      member.isActive
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}>
                      {member.isActive ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 group-focus-within:opacity-100 transition-opacity">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onEdit(member)}
                        className="hover:bg-primary/10"
                        aria-label={`Editar ${member.name}`}
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onDelete(member)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        aria-label={`Remover ${member.name}`}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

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