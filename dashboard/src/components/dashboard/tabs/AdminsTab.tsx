import { useMemo, useState } from 'react';
import { Plus, ShieldOff } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useAdmins, useCreateAdmin, useUpdateAdmin, useDeleteAdmin } from '@/hooks/useAdmin';
import { useHotelOptions } from '@/hooks/useHotelOptions';
import { getErrorMessage } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { SearchInput } from '@/components/ui/search-input';
import { TableSkeleton } from '@/components/ui/table-skeleton';
import { PageHeader } from '@/components/dashboard/common/PageHeader';
import { EmptyState, ErrorState } from '@/components/dashboard/common/StateViews';
import { toast } from '@/components/ui/toaster';
import { ConfirmDialog } from '@/components/dashboard/common/ConfirmDialog';
import { AdminsTable } from '@/components/dashboard/admins/AdminsTable';
import { AdminFormDialog } from '@/components/dashboard/admins/AdminFormDialog';
import type { AdminFormValues } from '@/components/dashboard/admins/adminSchema';
import { AccessDenied } from './AccessDenied';
import type { AdminUser } from '@/types/api';

export function AdminsTab() {
  const { user } = useAuth();
  const isSuperuser = user?.role === 'SUPERUSER';
  const { data: admins, isLoading, error, refetch } = useAdmins(isSuperuser);
  const hotels = useHotelOptions(isSuperuser);
  const createAdmin = useCreateAdmin();
  const updateAdmin = useUpdateAdmin();
  const deleteAdmin = useDeleteAdmin();

  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminUser | undefined>();
  const [toDelete, setToDelete] = useState<AdminUser | null>(null);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return admins ?? [];
    return (admins ?? []).filter((a) => {
      const hotelName = a.hotelId ? hotels.byId.get(a.hotelId)?.name ?? '' : '';
      return [a.name, a.email, hotelName].some((v) => v.toLowerCase().includes(term));
    });
  }, [admins, search, hotels.byId]);

  if (!isSuperuser) return <AccessDenied />;

  const openForm = (admin?: AdminUser) => {
    createAdmin.reset();
    updateAdmin.reset();
    setEditing(admin);
    setFormOpen(true);
  };

  const handleSubmit = async (values: AdminFormValues) => {
    const hotelId = values.role === 'HOTEL_ADMIN' && values.hotelId ? Number(values.hotelId) : undefined;
    const phone = values.phone?.trim() || undefined;
    try {
      if (editing) {
        await updateAdmin.mutateAsync({
          id: editing.id,
          data: { name: values.name, email: values.email, phone, role: values.role, hotelId },
        });
        toast.success(`Administrador ${values.name} atualizado.`);
      } else {
        await createAdmin.mutateAsync({
          name: values.name,
          email: values.email,
          phone,
          password: values.password ?? '',
          role: values.role,
          hotelId,
        });
        toast.success(`Administrador ${values.name} criado.`);
      }
      setFormOpen(false);
      setEditing(undefined);
    } catch {
      // error is shown inside the dialog via the mutation state
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    try {
      await deleteAdmin.mutateAsync(toDelete.id);
      toast.success(`Administrador ${toDelete.name} removido.`);
      setToDelete(null);
    } catch {
      // shown in the dialog
    }
  };

  const mutationError = editing ? updateAdmin.error : createAdmin.error;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Administradores"
        description="Contas com acesso ao painel e o hotel que cada uma gere"
        actions={
          <Button onClick={() => openForm()} className="flex items-center gap-2">
            <Plus size={18} aria-hidden="true" />
            Novo administrador
          </Button>
        }
      />

      <Card>
        <CardContent className="pt-6">
          <SearchInput value={search} onChange={setSearch} placeholder="Pesquisar por nome, email ou hotel" aria-label="Pesquisar administradores" />
        </CardContent>
      </Card>

      {isLoading ? (
        <Card><TableSkeleton rows={5} columns={6} /></Card>
      ) : error ? (
        <ErrorState error={error} title="Erro ao carregar administradores" onRetry={() => refetch()} />
      ) : filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={ShieldOff}
            title={search ? 'Nenhum administrador encontrado' : 'Ainda não há administradores'}
            description={search ? 'Tente outro termo de pesquisa.' : 'Crie o primeiro administrador de hotel.'}
            action={
              search ? (
                <Button variant="outline" size="sm" onClick={() => setSearch('')}>Limpar pesquisa</Button>
              ) : (
                <Button size="sm" onClick={() => openForm()}>Novo administrador</Button>
              )
            }
          />
        </Card>
      ) : (
        <AdminsTable
          admins={filtered}
          hotelsById={hotels.byId}
          currentUserId={user?.id}
          onEdit={openForm}
          onDelete={(admin) => { deleteAdmin.reset(); setToDelete(admin); }}
        />
      )}

      <AdminFormDialog
        open={formOpen}
        admin={editing}
        hotels={hotels.data ?? []}
        hotelsLoading={hotels.isLoading}
        saving={createAdmin.isPending || updateAdmin.isPending}
        error={mutationError ? getErrorMessage(mutationError) : null}
        onSubmit={handleSubmit}
        onClose={() => { setFormOpen(false); setEditing(undefined); }}
      />

      <ConfirmDialog
        open={!!toDelete}
        title="Remover administrador?"
        description={toDelete ? `${toDelete.name} (${toDelete.email}) deixa de ter acesso ao painel. Esta ação não pode ser desfeita.` : ''}
        confirmLabel="Remover"
        destructive
        loading={deleteAdmin.isPending}
        error={deleteAdmin.isError ? getErrorMessage(deleteAdmin.error) : null}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
