import { z } from "zod";


export const updateProfileSchema = z.object({
  firstName: z.string()
    .min(2, "Le prénom doit contenir au moins 2 caractères")
    .max(50, "Le prénom ne peut pas dépasser 50 caractères")
    .optional(),

  lastName: z.string()
    .min(2, "Le nom doit contenir au moins 2 caractères")
    .max(50, "Le nom ne peut pas dépasser 50 caractères")
    .optional(),

  phone: z.string()
    .regex(/^(\+)?[0-9\s\-()]+$/, "Format de numéro de téléphone invalide")
    .optional()
    .or(z.literal("")),

  dateOfBirth: z.string()
    .refine((date) => {
      if (!date) return true; // Optionnel
      const birthDate = new Date(date);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      return age >= 0 && age <= 120; // Entre 0 et 120 ans
    }, "Date de naissance invalide")
    .refine((date) => {
      if (!date) return true;
      const birthDate = new Date(date);
      const today = new Date();
      return birthDate <= today; // Ne peut pas être dans le futur
    }, "La date de naissance ne peut pas être dans le futur")
    .optional()
    .or(z.literal("")),

  nationality: z.string()
    .min(2, "La nationalité doit contenir au moins 2 caractères")
    .max(50, "La nationalité ne peut pas dépasser 50 caractères")
    .optional()
    .or(z.literal("")),

  preferredClass: z.enum(["economy", "premium", "business", "first"]).optional(),

  mealPreference: z.enum(["standard", "vegetarian", "vegan", "halal", "kosher", "gluten-free"]).optional(),

  loyaltyNumber: z.string()
    .max(20, "Le numéro de fidélité ne peut pas dépasser 20 caractères")
    .optional()
    .or(z.literal("")),

  specialRequests: z.string()
    .max(500, "Les demandes spéciales ne peuvent pas dépasser 500 caractères")
    .optional()
    .or(z.literal("")),
});

// Schéma de validation pour le changement de mot de passe
export const updatePasswordSchema = z.object({
  currentPassword: z.string()
    .min(1, "Le mot de passe actuel est requis"),

  newPassword: z.string()
    .min(8, "Le nouveau mot de passe doit contenir au moins 8 caractères")
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Le mot de passe doit contenir au moins une lettre minuscule, une lettre majuscule et un chiffre"),

  confirmPassword: z.string()
    .min(1, "La confirmation du mot de passe est requise"),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Les mots de passe ne correspondent pas",
  path: ["confirmPassword"],
});


export const uploadAvatarSchema = z.object({
  file: z.instanceof(File)
    .refine((file) => file.size <= 5 * 1024 * 1024, "La taille du fichier ne doit pas dépasser 5MB")
    .refine(
      (file) => ["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(file.type),
      "Le fichier doit être une image (JPEG, PNG, WebP)"
    ),
});


export type UpdateProfileSchema = z.infer<typeof updateProfileSchema>;
export type UpdatePasswordSchema = z.infer<typeof updatePasswordSchema>;
export type UploadAvatarSchema = z.infer<typeof uploadAvatarSchema>;