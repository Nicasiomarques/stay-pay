import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useStaff, useCreateStaff, useUpdateStaff, useDeleteStaff } from '@/hooks/useStaff';
import { StaffTable } from '@/components/dashboard/tables/StaffTable';
import { StaffForm } from '@/components/dashboard/forms/StaffForm';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Plus } from 'lucide-react';
import type { Staff, CreateStaffDto } from '@/types/api';

export function StaffTab() {
  const { user } = useAuth();
  const hotelId = user?.role === 'HOTEL_ADMIN' && user.hotelId ? user.hotelId : undefined;
  const { data: staff, isLoading } = useStaff(hotelId);
  const createStaff = useCreateStaff();
  const updateStaff = useUpdateStaff();
  const deleteStaff = useDeleteStaff();

  const [showForm, setShowForm] = useState(false);
  const [editingStaff, setEditingStaff] = useState<Staff | undefined>();

  if (!hotelId) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Funcionários</h1>
          <p className="text-gray-500 mt-1">Gerencie a equipe do hotel</p>
        </div>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-500">Nenhum hotel associado ao seu usuário.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleEdit = (member: Staff) => {
    setEditingStaff(member);
    setShowForm(true);
  };

  const handleDelete = async (member: Staff) => {
    if (confirm(`Tem certeza que deseja remover ${member.name}?`)) {
      await deleteStaff.mutateAsync({ id: member.id, hotelId });
    }
  };

  const handleSubmit = async (data: CreateStaffDto) => {
    if (editingStaff) {
      await updateStaff.mutateAsync({ id: editingStaff.id, data });
    } else {
      await createStaff.mutateAsync(data);
    }
    setShowForm(false);
    setEditingStaff(undefined);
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
            {editingStaff ? 'Atualize as informações do funcionário' : 'Adicione um novo membro à equipe'}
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
          <p className="text-gray-500 mt-1">Gerencie a equipe do hotel</p>
        </div>
        <Button onClick={() => setShowForm(true)} className="flex items-center gap-2">
          <Plus size={18} />
          Adicionar
        </Button>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="pt-6">
            <div className="h-64 bg-gray-200 animate-pulse rounded-lg" />
          </CardContent>
        </Card>
      ) : (
        <StaffTable
          staff={staff || []}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}