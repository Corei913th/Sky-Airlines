
import { z } from 'zod';
import { Gender } from '../types/booking.type';
import { getAge } from '@/utils/common';




// Schéma de base pour un passager
export const PassengerSchema = z.object({
  firstName: z.string()
    .min(1, { message: 'Le prénom est requis' })
    .max(50, { message: 'Le prénom ne peut pas dépasser 50 caractères' })
    .regex(/^[a-zA-ZÀ-ÿ\s\-']+$/, { message: 'Le prénom ne peut contenir que des lettres, espaces, tirets et apostrophes' })
    .transform(str => str.trim()),

  lastName: z.string()
    .min(1, { message: 'Le nom est requis' })
    .max(50, { message: 'Le nom ne peut pas dépasser 50 caractères' })
    .regex(/^[a-zA-ZÀ-ÿ\s\-']+$/, { message: 'Le nom ne peut contenir que des lettres, espaces, tirets et apostrophes' })
    .transform(str => str.trim()),

  dateOfBirth: z.string()
    .min(1, { message: 'La date de naissance est requise' })
    .refine((date) => !isNaN(new Date(date).getTime()), {
      message: 'Date de naissance invalide'
    })
    .refine((date) => {
      const birthDate = new Date(date);
      const today = new Date();
      return birthDate <= today;
    }, {
      message: 'La date de naissance ne peut pas être dans le futur'
    })
    .refine((date) => {
      const age = getAge(date);
      return age >= 0;
    }, {
      message: 'Date de naissance invalide'
    })
    .refine((date) => {
      const age = getAge(date);
      return age <= 120;
    }, {
      message: 'L\'âge ne peut pas dépasser 120 ans'
    }),

  passportNumber: z.string()
    .min(1, { message: 'Le numéro de passeport est requis' })
    .max(20, { message: 'Le numéro de passeport ne peut pas dépasser 20 caractères' })
    .regex(/^[A-Z0-9]+$/, { message: 'Le numéro de passeport ne peut contenir que des lettres majuscules et des chiffres' })
    .transform(str => str.trim().toUpperCase()),

  nationality: z.string()
    .length(3, { message: 'La nationalité doit être un code ISO à 3 lettres' })
    .regex(/^[A-Z]{3}$/, { message: 'La nationalité doit contenir 3 lettres majuscules' })
    .transform(str => str.toUpperCase()),

  gender: z.enum(Gender)
    .optional()
    .nullable(),

  email: z.string()
    .email({ message: 'Format d\'email invalide' })
    .optional()
    .nullable()
    .transform(str => str ? str.trim().toLowerCase() : null),

  bookingId: z.string()
    .nullable()
    .optional()
});

// Types dérivés du schéma
export type CreatePassengerDTO = z.infer<typeof PassengerSchema>;
export type Passenger = z.infer<typeof PassengerSchema>;

// Schéma étendu avec validation de type de passager
export const CreatePassengerSchema = PassengerSchema.superRefine((data, ctx) => {
  const age = getAge(data.dateOfBirth);
  
  // Validation du type de passager
  if (age < 2) {
    // Nourrisson
    if (!data.passportNumber.match(/^[A-Z0-9]{1,9}$/)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Format de passeport invalide pour un nourrisson',
        path: ['passportNumber']
      });
    }
  } else if (age < 12) {
    // Enfant
    if (data.passportNumber.length < 3) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Le passeport d\'un enfant doit avoir au moins 3 caractères',
        path: ['passportNumber']
      });
    }
  }
  // Adulte - pas de validation supplémentaire
});

// Fonctions de validation
export const validatePassenger = (data: unknown) => {
  return CreatePassengerSchema.safeParse(data);
};

export const validatePassengerStrict = (data: unknown) => {
  return CreatePassengerSchema.strict().safeParse(data);
};

// Fonction de validation avec transformation et gestion d'erreurs détaillée
export const safeValidatePassenger = (data: unknown) => {
  try {
    const result = CreatePassengerSchema.parse(data);
    return { success: true, data: result };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const formattedErrors = error.issues.map(issue => ({
        path: issue.path.join('.'),
        message: issue.message,
        code: issue.code
      }));
      
      return {
        success: false,
        error: formattedErrors
      };
    }
    
    // Pour les autres types d'erreurs
    return {
      success: false,
      error: [{ path: '', message: 'Erreur de validation inattendue', code: 'custom' }]
    };
  }
};

// Fonction utilitaire pour obtenir le type de passager
export const getPassengerType = (dateOfBirth: string): 'INFANT' | 'CHILD' | 'ADULT' => {
  const age = getAge(dateOfBirth);
  
  if (age < 2) return 'INFANT';
  if (age < 12) return 'CHILD';
  return 'ADULT';
};

// Validation par lot de plusieurs passagers
export const validatePassengersBatch = (passengers: unknown[]) => {
  const results = passengers.map((passenger, index) => {
    const result = validatePassenger(passenger);
    
    return {
      index,
      success: result.success,
      data: result.success ? result.data : null,
      errors: result.success ? null : result.error.issues.map(issue => ({
        path: issue.path.join('.'),
        message: issue.message
      }))
    };
  });
  
  const allValid = results.every(result => result.success);
  const validPassengers = results.filter(result => result.success).map(result => result.data!);
  const invalidPassengers = results.filter(result => !result.success);
  
  return {
    allValid,
    validPassengers,
    invalidPassengers,
    total: results.length,
    validCount: validPassengers.length,
    invalidCount: invalidPassengers.length
  };
};