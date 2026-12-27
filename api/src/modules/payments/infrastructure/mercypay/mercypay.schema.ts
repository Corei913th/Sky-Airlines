import { z } from 'zod';
import { PaymentStatus, SessionStatus } from './mercypay-vocabulary';

const metadata = z.object({ reference: z.string().optional() }).nullish();

export const sessionCreatedSchema = z.object({
  data: z.object({ id: z.string(), client_secret: z.string() }),
});
export const paymentCreatedSchema = z.object({ data: z.object({ id: z.string() }) });

export const paymentSchema = z.object({
  data: z.object({
    id: z.string(),
    status: z.enum(PaymentStatus),
    amount: z.number(),
    currency: z.string(),
    checkout_session: z.string().nullish(),
    metadata,
  }),
});

export const sessionSchema = z.object({
  data: z.object({
    id: z.string(),
    status: z.enum(SessionStatus),
    amount: z.number(),
    currency: z.string(),
    payment: z.object({ id: z.string(), status: z.enum(PaymentStatus) }).nullish(),
    metadata,
  }),
});

export const webhookSchema = z.object({
  id: z.string(),
  type: z.string(),
  data: z.object({ id: z.string().optional(), checkout_session: z.string().nullish() }),
});

export type MercyPayPayment = z.infer<typeof paymentSchema>['data'];
export type MercyPaySession = z.infer<typeof sessionSchema>['data'];
