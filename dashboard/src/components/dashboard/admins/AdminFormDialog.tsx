import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SelectWithSearch } from '@/components/ui/select-with-search';
import { selectClassName } from '@/components/dashboard/bookings/BookingsFilters';
import type { HotelOption } from '@/hooks/useHotelOptions';
import type { AdminUser } from '@/types/api';
import { adminFormSchema, type AdminFormValues } from './adminSchema';

interface AdminFormDialogProps {
  open: boolean;
  admin?: AdminUser;
  hotels: HotelOption[];
  hotelsLoading: boolean;
  saving: boolean;
  error: string | null;
  onSubmit: (values: AdminFormValues) => void;
  onClose: () => void;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return <p id={id} className="text-xs text-red-700">{message}</p>;
}

export function AdminFormDialog({ open, admin, hotels, hotelsLoading, saving, error, onSubmit, onClose }: AdminFormDialogProps) {
  const isEdit = !!admin;
  const { register, handleSubmit, control, watch, reset, formState: { errors } } = useForm<AdminFormValues>({
    resolver: zodResolver(adminFormSchema),
  });

  useEffect(() => {
    if (!open) return;
    reset({
      mode: isEdit ? 'edit' : 'create',
      name: admin?.name ?? '',
      email: admin?.email ?? '',
      phone: admin?.phone ?? '',
      password: '',
      role: admin?.role ?? 'HOTEL_ADMIN',
      hotelId: admin?.hotelId ? String(admin.hotelId) : '',
    });
  }, [open, admin, isEdit, reset]);

  const role = watch('role');

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next && !saving) onClose(); }}>
      <DialogContent className="overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Editar administrador' : 'Novo administrador'}</DialogTitle>
          <DialogDescription>
            {isEdit ? 'Atualize os dados e o hotel atribuído.' : 'Crie uma conta de acesso ao painel e atribua-a a um hotel.'}
          </DialogDescription>
        </DialogHeader>

        <form id="admin-form" className="space-y-4" noValidate onSubmit={handleSubmit(onSubmit)}>
          <input type="hidden" {...register('mode')} />
          <div className="space-y-1.5">
            <Label htmlFor="admin-name">Nome</Label>
            <Input id="admin-name" autoComplete="name" aria-invalid={!!errors.name} aria-describedby="admin-name-error" {...register('name')} />
            <FieldError id="admin-name-error" message={errors.name?.message} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="admin-email">Email</Label>
            <Input id="admin-email" type="email" autoComplete="email" aria-invalid={!!errors.email} aria-describedby="admin-email-error" {...register('email')} />
            <FieldError id="admin-email-error" message={errors.email?.message} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="admin-phone">Telefone (opcional)</Label>
            <Input id="admin-phone" type="tel" autoComplete="tel" placeholder="+244 9XX XXX XXX" {...register('phone')} />
          </div>
          {!isEdit && (
            <div className="space-y-1.5">
              <Label htmlFor="admin-password">Palavra-passe inicial</Label>
              <Input id="admin-password" type="password" autoComplete="new-password" aria-invalid={!!errors.password} aria-describedby="admin-password-error" {...register('password')} />
              <FieldError id="admin-password-error" message={errors.password?.message} />
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="admin-role">Função</Label>
            <select id="admin-role" className={selectClassName} {...register('role')}>
              <option value="HOTEL_ADMIN">Administrador de hotel</option>
              <option value="SUPERUSER">Superutilizador</option>
            </select>
          </div>
          {role === 'HOTEL_ADMIN' && (
            <div className="space-y-1.5">
              <Label>Hotel</Label>
              <Controller
                control={control}
                name="hotelId"
                render={({ field }) => (
                  <SelectWithSearch
                    value={field.value ?? ''}
                    onChange={field.onChange}
                    options={hotels.map((h) => ({ value: String(h.id), label: `${h.name} — ${h.location}` }))}
                    placeholder={hotelsLoading ? 'A carregar hotéis...' : 'Selecione um hotel'}
                    emptyMessage="Nenhum hotel encontrado"
                  />
                )}
              />
              <FieldError id="admin-hotel-error" message={errors.hotelId?.message} />
            </div>
          )}
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        </form>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose} disabled={saving}>Cancelar</Button>
          <Button type="submit" form="admin-form" disabled={saving}>
            {saving ? 'A guardar...' : isEdit ? 'Guardar alterações' : 'Criar administrador'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
