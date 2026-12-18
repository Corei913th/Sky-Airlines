import { z } from 'zod';

// The number that receives the prompt: a Cameroonian mobile-money account, in international format. Which operator it belongs to is the payer's word
// (numbers are portable), and the provider checks it.
export const CAMEROON_MOBILE_MONEY_REGEX = /^\+2376[5-9]\d{7}$/;

export const paySchema = z.discriminatedUnion('method', [
  z.object({ method: z.literal('CARD') }),
  z.object({
    method: z.literal('MOBILE_MONEY'),
    operator: z.enum(['MTN', 'ORANGE']),
    phone: z
      .string()
      .regex(
        CAMEROON_MOBILE_MONEY_REGEX,
        'Mobile-money number in international format, e.g. +237670000000',
      ),
  }),
]);
export type PayDto = z.infer<typeof paySchema>;
