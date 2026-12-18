import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useStaff, useCreateStaff, useUpdateStaff, useDeleteStaff } from '@/hooks/useStaff';
import { StaffTable } from '@/components/dashboard/tables/StaffTable';
import { StaffForm } from '@/components/dashboard/forms/StaffForm';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Plus } from 'lucide-react';
import { ErrorState } from '@/components/dashboard/common/StateViews';
import { ConfirmDialog } from '@/components/dashboard/common/ConfirmDialog';
import { toast } from '@/components/ui/toaster';
import { getErrorMessage } from '@/lib/api';
import { TableSkeleton } from '@/components/ui/table-skeleton';
import type { Staff, CreateStaffDto } from '@/types/api';

export function StaffTab() {
  const { user } = useAuth();
  const hotelId = user?.role === 'HOTEL_ADMIN' && user.hotelId ? user.hotelId : undefined;
  const { data: staff, isLoading, error, refetch } = useStaff(hotelId);
  const createStaff = useCreateStaff();
  const updateStaff = useUpdateStaff();
  const deleteStaff = useDeleteStaff();

  const [showForm, setShowForm] = useState(false);
  const [editingStaff, setEditingStaff] = useState<Staff | undefined>();
  const [toDelete, setToDelete] = useState<Staff | null>(null);

  if (!hotelId) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Funcionários</h1>
          <p className="text-gray-500 mt-1">Gira a equipa do hotel</p>
        </div>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-500">Nenhum hotel associado ao seu utilizador.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleEdit = (member: Staff) => {
    setEditingStaff(member);
    setShowForm(true);
  };

  const handleDelete = (member: Staff) => {
    deleteStaff.reset();
    setToDelete(member);
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    try {
      await deleteStaff.mutateAsync({ id: toDelete.id, hotelId });
      toast.success(`${toDelete.name} removido da equipa.`);
      setToDelete(null);
    } catch {
      // error is shown inside the confirm dialog
    }
  };

  const handleSubmit = async (data: CreateStaffDto) => {
    try {
      if (editingStaff) {
        await updateStaff.mutateAsync({ id: editingStaff.id, data });
      } else {
        await createStaff.mutateAsync(data);
      }
      toast.success(editingStaff ? 'Funcionário atualizado.' : 'Funcionário adicionado.');
      setShowForm(false);
      setEditingStaff(undefined);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingStaff(undefined);
  };

  if (showForm) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {editingStaff ? 'Editar Funcionário' : 'Novo Funcionário'}
          </h1>
          <p className="text-gray-500 mt-1">
            {editingStaff ? 'Atualize as informações do funcionário' : 'Adicione um novo membro à equipa'}
          </p>
        </div>
        <div className="flex justify-center">
          <StaffForm
            staff={editingStaff}
            hotelId={hotelId}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            loading={createStaff.isPending || updateStaff.isPending}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Funcionários</h1>
          <p className="text-gray-500 mt-1">Gira a equipa do hotel</p>
        </div>
        <Button onClick={() => setShowForm(true)} className="flex items-center gap-2">
          <Plus size={18} aria-hidden="true" />
          Adicionar funcionário
        </Button>
      </div>

      {isLoading ? (
        <Card><TableSkeleton rows={5} columns={5} /></Card>
      ) : error ? (
        <ErrorState error={error} title="Erro ao carregar funcionários" onRetry={() => refetch()} />
      ) : (
        <StaffTable
          staff={staff || []}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}

      <ConfirmDialog
        open={!!toDelete}
        title="Remover funcionário?"
        description={toDelete ? `${toDelete.name} será removido da equipa do hotel. Esta ação não pode ser desfeita.` : ''}
        confirmLabel="Remover"
        destructive
        loading={deleteStaff.isPending}
        error={deleteStaff.isError ? getErrorMessage(deleteStaff.error) : null}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}