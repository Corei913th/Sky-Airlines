import { z } from 'zod';
import { emailField } from './login.schema';
import { nameField } from './update-profile.schema';

export const registerSchema = z.object({
  email: emailField,
  firstName: nameField('firstName').optional(),
  lastName: nameField('lastName').optional(),
});
export type RegisterDto = z.infer<typeof registerSchema>;
