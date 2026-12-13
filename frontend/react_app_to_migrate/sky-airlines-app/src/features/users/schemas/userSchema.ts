import { UserRole } from "@/features/users/types/enum/user.enum";
import { z } from "zod";


export const userSchema = z.object({
  firstName: z.string({
    message: "Name is required !",
  }),

  lastName: z.string({
    message: "Last name is required !",
  }),

  email: z.email({
    message: "Enter a valid email address",
  }),

  password: z.string({
    message: "Password is required",
  }),

  role: z.enum([UserRole.ADMIN, UserRole.CLIENT], {
    message: "Role is required",
  }),

  phone: z.string().optional(),

  dateOfBirth: z.string().optional(),

  nationality: z.string().optional(),

  preferredClass: z.enum(["economy", "premium", "business", "first"]).optional(),

  mealPreference: z.enum(["standard", "vegetarian", "vegan", "halal", "kosher", "gluten-free"]).optional(),

  loyaltyNumber: z.string().optional(),

  specialRequests: z.string().optional(),

  avatarUrl: z.string().optional(),

  bookingCount: z.number().optional(),

  upcomingFlights: z.number().optional(),

  created_at: z.string().optional(),

  updated_at: z.string().optional(),
});


export const updateUserDataSchema = userSchema.partial();
export type UpdateUserDataSchema = z.infer<typeof updateUserDataSchema>;
export type User = z.infer<typeof userSchema>;