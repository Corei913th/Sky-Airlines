import { z } from 'zod';

export const luhnCheck = (num: string) => {
  const sanitized = num.replace(/\s+/g, '');
  if (!/^\d+$/.test(sanitized)) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = sanitized.length - 1; i >= 0; i--) {
    let digit = parseInt(sanitized.charAt(i), 10);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
};

export const expiryRegex = /^(0[1-9]|1[0-2])\/(\d{2})$/; // MM/YY

export const CardPaymentSchema = z.object({
  holderName: z.string().min(2, 'Nom du titulaire requis'),
  cardNumber: z
    .string()
    .min(12, 'Numéro de carte invalide')
    .refine(luhnCheck, 'Numéro de carte invalide'),
  expiry: z
    .string()
    .regex(expiryRegex, 'Format MM/YY')
    .refine((val) => {
      const match = expiryRegex.exec(val);
      if (!match) return false;
      const month = parseInt(match[1], 10);
      const year = 2000 + parseInt(match[2], 10);
      const now = new Date();
      const exp = new Date(year, month);
      return exp > now;
    }, 'Carte expirée'),
  cvc: z.string().regex(/^\d{3,4}$/g, 'CVC invalide'),
});

export const MobileMoneySchema = z.object({
  provider: z.enum(['MTN', 'Orange']),
  phone: z
    .string()
    .min(8, 'Numéro invalide')
    .regex(/^\+?\d{8,15}$/g, 'Numéro invalide'),
});

export type CardPaymentDTO = z.infer<typeof CardPaymentSchema>;
export type MobileMoneyDTO = z.infer<typeof MobileMoneySchema>;
