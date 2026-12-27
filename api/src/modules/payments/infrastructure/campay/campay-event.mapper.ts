import { z } from 'zod';
import { campayPaid } from './campay-demo';
import { type GatewayEvent, GatewayOutcome } from '../../domain/payment-gateway';

const CamPayStatus = { SUCCESSFUL: 'SUCCESSFUL', FAILED: 'FAILED', PENDING: 'PENDING' } as const;

// The event types are NotchPay's words: the admin queries read them.
const EVENTS = {
  [CamPayStatus.SUCCESSFUL]: { type: 'payment.complete', outcome: GatewayOutcome.SUCCEEDED },
  [CamPayStatus.FAILED]: { type: 'payment.failed', outcome: GatewayOutcome.FAILED },
  [CamPayStatus.PENDING]: { type: 'payment.pending', outcome: GatewayOutcome.IGNORED },
};

const transactionSchema = z.object({
  reference: z.string(),
  external_reference: z.string().nullish(),
  status: z.enum(CamPayStatus),
  amount: z.union([z.number(), z.string()]),
  currency: z.string(),
  description: z.string().nullish(),
});

// The id changes only with the payment's state, so that asking again records nothing new.
export function toGatewayEvent(body: unknown): GatewayEvent | null {
  const parsed = transactionSchema.safeParse(body);
  if (!parsed.success) return null;

  const { reference, external_reference, status, amount, currency, description } = parsed.data;
  return {
    id: `campay:${reference}:${status}`,
    ...EVENTS[status],
    references: [reference, external_reference].filter((r) => typeof r === 'string'),
    amount: campayPaid(String(amount), description ?? ''),
    currency,
    occurredAt: new Date(),
    payload: body,
  };
}
