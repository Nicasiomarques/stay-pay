import { Pencil, Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/format';
import type { HotelOption } from '@/hooks/useHotelOptions';
import type { AdminUser } from '@/types/api';

interface AdminsTableProps {
  admins: AdminUser[];
  hotelsById: Map<number, HotelOption>;
  currentUserId?: number;
  onEdit: (admin: AdminUser) => void;
  onDelete: (admin: AdminUser) => void;
}

const th = 'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-600';
const td = 'px-4 py-3 text-sm text-gray-700';

export function AdminsTable({ admins, hotelsById, currentUserId, onEdit, onDelete }: AdminsTableProps) {
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px]">
          <caption className="sr-only">Administradores ({admins.length})</caption>
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th scope="col" className={th}>Nome</th>
              <th scope="col" className={th}>Função</th>
              <th scope="col" className={th}>Hotel</th>
              <th scope="col" className={th}>Telefone</th>
              <th scope="col" className={th}>Criado em</th>
              <th scope="col" className={`${th} text-right`}>Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {admins.map((admin) => {
              const isSelf = admin.id === currentUserId;
              const hotel = admin.hotelId ? hotelsById.get(admin.hotelId) : undefined;
              return (
                <tr key={admin.id} className="hover:bg-gray-50">
                  <td className={td}>
                    <p className="font-medium text-gray-900">{admin.name}{isSelf && <span className="text-gray-500 font-normal"> (você)</span>}</p>
                    <p className="text-xs text-gray-500">{admin.email}</p>
                  </td>
                  <td className={td}>
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${admin.role === 'SUPERUSER' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}`}>
                      {admin.role === 'SUPERUSER' ? 'Superutilizador' : 'Admin. de hotel'}
                    </span>
                  </td>
                  <td className={td}>
                    {admin.role === 'SUPERUSER'
                      ? <span className="text-gray-500">Todos</span>
                      : hotel?.name ?? (admin.hotelId ? `Hotel #${admin.hotelId}` : <span className="text-red-700">Sem hotel</span>)}
                  </td>
                  <td className={td}>{admin.phone || '—'}</td>
                  <td className={td}>{formatDate(admin.createdAt)}</td>
                  <td className={`${td} text-right`}>
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="sm" onClick={() => onEdit(admin)} aria-label={`Editar ${admin.name}`}>
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDelete(admin)}
                        disabled={isSelf}
                        title={isSelf ? 'Não pode remover a sua própria conta' : undefined}
                        aria-label={`Remover ${admin.name}`}
                        className="text-red-700 hover:text-red-800"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
