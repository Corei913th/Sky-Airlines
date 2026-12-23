import { z } from 'zod';
import { setPasswordSchema } from '@sky-airlines/contracts';

export const setPasswordFormSchema = setPasswordSchema
  .extend({ confirmPassword: z.string() })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'passwordMismatch',
    path: ['confirmPassword'],
  });

export type SetPasswordFormValues = z.infer<typeof setPasswordFormSchema>;
