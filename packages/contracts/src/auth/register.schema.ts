import { z } from 'zod';

export const registerSchema = z.object({
  email: z.email('emailInvalid'),
  firstName: z.string().min(1, 'firstNameEmpty').optional(),
  lastName: z.string().min(1, 'lastNameEmpty').optional(),
});
export type RegisterDto = z.infer<typeof registerSchema>;
