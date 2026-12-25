import { z } from 'zod';
import { emailField } from './login.schema';

export const registerSchema = z.object({
  email: emailField,
  firstName: z.string().min(1, 'firstNameEmpty').optional(),
  lastName: z.string().min(1, 'lastNameEmpty').optional(),
});
export type RegisterDto = z.infer<typeof registerSchema>;
