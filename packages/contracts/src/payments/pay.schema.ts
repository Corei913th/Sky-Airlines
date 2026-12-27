import { z } from 'zod';
import { MobileMoneyOperator, PaymentMethod } from './pay';

// The number that receives the prompt: a Cameroonian mobile-money account, in international format. Which operator it belongs to is the payer's word
// (numbers are portable), and the provider checks it.
// MTN and Orange mobile numbers: 64 to 69 (64x is Orange).
export const CAMEROON_MOBILE_MONEY_REGEX = /^\+2376[4-9]\d{7}$/;

// The payer ticks the box: nothing is charged under terms they did not accept.
const acceptTerms = z.literal(true);

export const paySchema = z.discriminatedUnion('method', [
  z.object({ method: z.literal(PaymentMethod.CARD), acceptTerms }),
  z.object({
    method: z.literal(PaymentMethod.MOBILE_MONEY),
    acceptTerms,
    operator: z.enum(MobileMoneyOperator),
    phone: z.string().regex(CAMEROON_MOBILE_MONEY_REGEX, 'mobileNumber'),
  }),
]);
export type PayDto = z.infer<typeof paySchema>;
