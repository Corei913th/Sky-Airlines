import { z } from 'zod';

export const registerSchema = z.object({
  email: z.email('Adresse email invalide.'),
  firstName: z.string().min(1, 'Le prénom ne peut pas être vide.').optional(),
  lastName: z.string().min(1, 'Le nom ne peut pas être vide.').optional(),
});
export type RegisterDto = z.infer<typeof registerSchema>;
