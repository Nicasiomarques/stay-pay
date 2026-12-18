import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { SelectWithSearch } from '@/components/ui/select-with-search';
import { CheckCircle2, AlertCircle, Loader2, Save } from 'lucide-react';
import type { Staff, CreateStaffDto } from '@/types/api';
import { cn } from '@/lib/utils';

const staffSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  email: z.string().email('Email inválido'),
  phone: z.string().optional(),
  position: z.string().min(2, 'Cargo deve ter pelo menos 2 caracteres'),
});

type StaffFormData = z.infer<typeof staffSchema>;

interface StaffFormProps {
  staff?: Staff;
  hotelId: number;
  onSubmit: (data: CreateStaffDto) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

const POSITIONS = [
  { value: 'gerente', label: 'Gerente' },
  { value: 'rececionista', label: 'Rececionista' },
  { value: 'camareira', label: 'Camareira' },
  { value: 'cozinheiro', label: 'Cozinheiro' },
  { value: 'barista', label: 'Barista' },
  { value: 'seguranca', label: 'Segurança' },
  { value: 'manutencao', label: 'Manutenção' },
  { value: ' receptionist', label: 'Recepcionista' },
  { value: 'admin', label: 'Administrativo' },
  { value: 'outros', label: 'Outro' },
];

// Phone mask handler
const formatPhone = (value: string): string => {
  const digits = value.replace(/\D/g, '').slice(0, 12);
  if (digits.length <= 2) return digits;
  if (digits.length <= 5) return `+244 ${digits.slice(2)}`;
  return `+244 ${digits.slice(2, 5)} ${digits.slice(5, 9)}`;
};

export function StaffForm({ staff, hotelId, onSubmit, onCancel, loading }: StaffFormProps) {
  const [phoneValue, setPhoneValue] = useState(staff?.phone || '');
  
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isValid, isSubmitting },
  } = useForm<StaffFormData>({
    resolver: zodResolver(staffSchema),
    mode: 'onChange', // Enable real-time validation
    defaultValues: staff
      ? {
          name: staff.name,
          email: staff.email,
          phone: staff.phone || '',
          position: staff.position,
        }
      : {
          name: '',
          email: '',
          phone: '',
          position: '',
        },
  });

  const watchedFields = watch();

  // Check if field has error
  const hasError = (field: keyof StaffFormData) => !!errors[field];
  const errorMessage = (field: keyof StaffFormData) => errors[field]?.message;

  // Check if field is valid (no error and has value)
  const isFieldValid = (field: keyof StaffFormData) => {
    const value = watchedFields[field];
    return value && value.toString().length > 0 && !errors[field];
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhone(e.target.value);
    setPhoneValue(formatted);
    setValue('phone', formatted);
  };

  const handleFormSubmit = async (data: StaffFormData) => {
    await onSubmit({
      ...data,
      hotelId,
    });
  };

  const getValidationIcon = (field: keyof StaffFormData) => {
    if (!watchedFields[field] || watchedFields[field].toString().length === 0) return null;
    if (hasError(field)) {
      return <AlertCircle className="h-4 w-4 text-red-500" />;
    }
    if (isFieldValid(field)) {
      return <CheckCircle2 className="h-4 w-4 text-green-500" />;
    }
    return null;
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {staff ? 'Editar Funcionário' : 'Novo Funcionário'}
          {loading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
          {/* Name Field */}
          <div className="space-y-2">
            <Label htmlFor="name">
              Nome Completo <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <Input
                id="name"
                placeholder="João Manuel"
                {...register('name')}
                disabled={loading}
                className={cn(
                  hasError('name') && 'border-red-500 focus:border-red-500',
                  isFieldValid('name') && 'border-green-500 focus:border-green-500'
                )}
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                {getValidationIcon('name')}
              </div>
            </div>
            <div className="flex items-center gap-2 min-h-5">
              {hasError('name') && (
                <p className="text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {errorMessage('name')}
                </p>
              )}
              {isFieldValid('name') && (
                <p className="text-sm text-green-600 flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" />
                  Nome válido
                </p>
              )}
            </div>
          </div>

          {/* Email Field */}
          <div className="space-y-2">
            <Label htmlFor="email">
              Email <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <Input
                id="email"
                type="email"
                placeholder="joao@staygo.ao"
                {...register('email')}
                disabled={loading}
                className={cn(
                  hasError('email') && 'border-red-500 focus:border-red-500',
                  isFieldValid('email') && 'border-green-500 focus:border-green-500'
                )}
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                {getValidationIcon('email')}
              </div>
            </div>
            <div className="flex items-center gap-2 min-h-5">
              {hasError('email') && (
                <p className="text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {errorMessage('email')}
                </p>
              )}
              {isFieldValid('email') && (
                <p className="text-sm text-green-600 flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" />
                  Email válido
                </p>
              )}
            </div>
          </div>

          {/* Phone Field with Mask */}
          <div className="space-y-2">
            <Label htmlFor="phone">
              Telefone <span className="text-muted-foreground">(opcional)</span>
            </Label>
            <div className="relative">
              <Input
                id="phone"
                type="tel"
                value={phoneValue}
                onChange={handlePhoneChange}
                placeholder="+244 923 456 789"
                disabled={loading}
                className={cn(
                  hasError('phone') && 'border-red-500 focus:border-red-500',
                  phoneValue && !hasError('phone') && 'border-green-500 focus:border-green-500'
                )}
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                {getValidationIcon('phone')}
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Formato: +244 XXX XXX XXX
            </p>
          </div>

          {/* Position Field with Autocomplete */}
          <div className="space-y-2">
            <Label htmlFor="position">
              Cargo <span className="text-red-500">*</span>
            </Label>
            <SelectWithSearch
              value={watchedFields.position || ''}
              onChange={(value) => setValue('position', value, { shouldValidate: true })}
              options={POSITIONS}
              placeholder="Selecione ou digite o cargo..."
              emptyMessage="Nenhuma opção encontrada"
            />
            {hasError('position') && (
              <p className="text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {errorMessage('position')}
              </p>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex gap-3 pt-2 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={loading}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button 
              type="submit" 
              disabled={loading || !isValid} 
              className="flex-1 gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Salvando...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  {staff ? 'Atualizar' : 'Adicionar'}
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}