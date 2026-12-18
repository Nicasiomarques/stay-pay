import { z } from 'zod';

export const adminFormSchema = z
  .object({
    mode: z.enum(['create', 'edit']),
    name: z.string().trim().min(2, 'O nome deve ter pelo menos 2 caracteres'),
    email: z.string().trim().email('Email inválido'),
    phone: z.string().trim().optional(),
    password: z.string().optional(),
    role: z.enum(['HOTEL_ADMIN', 'SUPERUSER']),
    hotelId: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.mode === 'create' && (!data.password || data.password.length < 8)) {
      ctx.addIssue({ code: 'custom', path: ['password'], message: 'A palavra-passe deve ter pelo menos 8 caracteres' });
    }
    if (data.role === 'HOTEL_ADMIN' && !data.hotelId) {
      ctx.addIssue({ code: 'custom', path: ['hotelId'], message: 'Selecione o hotel que este administrador gere' });
    }
  });

export type AdminFormValues = z.infer<typeof adminFormSchema>;
