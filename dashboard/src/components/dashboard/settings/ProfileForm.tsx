import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/contexts/AuthContext';
import { useUpdateProfile } from '@/hooks/useProfile';
import { getErrorMessage } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Feedback } from '@/components/dashboard/common/StateViews';

const profileSchema = z.object({
  name: z.string().trim().min(2, 'O nome deve ter pelo menos 2 caracteres').max(100, 'Máximo de 100 caracteres'),
  phone: z.string().trim().max(30, 'Telefone demasiado longo').optional(),
});

type ProfileValues = z.infer<typeof profileSchema>;

export function ProfileForm() {
  const { user, updateUser } = useAuth();
  const updateProfile = useUpdateProfile();
  const { register, handleSubmit, reset, formState: { errors, isDirty } } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name ?? '', phone: user?.phone ?? '' },
  });

  useEffect(() => {
    reset({ name: user?.name ?? '', phone: user?.phone ?? '' });
  }, [user?.name, user?.phone, reset]);

  const onSubmit = async (values: ProfileValues) => {
    const data = { name: values.name, phone: values.phone ?? '' };
    try {
      const updated = await updateProfile.mutateAsync(data);
      updateUser({ name: updated?.name ?? data.name, phone: updated?.phone ?? (data.phone || null) });
    } catch {
      // shown below via mutation state
    }
  };

  return (
    <form className="space-y-4" noValidate onSubmit={handleSubmit(onSubmit)}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="profile-name">Nome</Label>
          <Input id="profile-name" autoComplete="name" aria-invalid={!!errors.name} aria-describedby="profile-name-error" {...register('name')} />
          {errors.name && <p id="profile-name-error" className="text-xs text-red-700">{errors.name.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="profile-phone">Telefone</Label>
          <Input id="profile-phone" type="tel" autoComplete="tel" placeholder="+244 9XX XXX XXX" aria-invalid={!!errors.phone} {...register('phone')} />
          {errors.phone && <p className="text-xs text-red-700">{errors.phone.message}</p>}
        </div>
      </div>
      {updateProfile.isSuccess && !isDirty && <Feedback type="success" message="Perfil atualizado." onDismiss={() => updateProfile.reset()} />}
      {updateProfile.isError && <Feedback type="error" message={getErrorMessage(updateProfile.error)} />}
      <div className="flex justify-end">
        <Button type="submit" disabled={!isDirty || updateProfile.isPending}>
          {updateProfile.isPending ? 'A guardar...' : 'Guardar alterações'}
        </Button>
      </div>
    </form>
  );
}
