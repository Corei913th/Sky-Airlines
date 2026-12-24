import { z } from 'zod';
import { type GatewayEvent, GatewayOutcome } from '../../domain/payment-gateway';

// `reference` is NotchPay's own (`trx.…`); ours comes back as `merchant_reference` and `trxref`. Older payloads name the type `event`.
const webhookSchema = z.object({
  id: z.string().optional(),
  type: z.string().optional(),
  event: z.string().optional(),
  created_at: z.string().optional(),
  data: z
    .object({
      reference: z.string().optional(),
      merchant_reference: z.string().optional(),
      trxref: z.string().optional(),
      amount: z.union([z.number(), z.string()]).optional(),
      currency: z.string().optional(),
    })
    .default({}),
});

const OUTCOMES: Record<string, GatewayOutcome> = {
  'payment.complete': GatewayOutcome.SUCCEEDED,
  'payment.failed': GatewayOutcome.FAILED,
  'payment.canceled': GatewayOutcome.FAILED,
  'payment.expired': GatewayOutcome.FAILED,
};

/**
 * Reads a NotchPay webhook body.
 *
 * @param body The parsed JSON.
 * @returns {GatewayEvent | null} The event, or `null` when the body is not a webhook. An event with no id is identified by its type
 * and references, which is enough to recognise a redelivery.
 */
export function toGatewayEvent(body: unknown): GatewayEvent | null {
  const parsed = webhookSchema.safeParse(body);
  const type = parsed.data?.type ?? parsed.data?.event;
  if (!parsed.success || !type) return null;

  const { id, created_at, data } = parsed.data;
  const references = [
    ...new Set(
      [data.merchant_reference, data.trxref, data.reference].filter((r) => r !== undefined),
    ),
  ];
  const createdAt = created_at ? new Date(created_at) : new Date();

  return {
    id: id ?? `${type}:${references.join(',')}`,
    type,
    outcome: OUTCOMES[type] ?? GatewayOutcome.IGNORED,
    references,
    amount: data.amount === undefined ? null : String(data.amount),
    currency: data.currency ?? null,
    occurredAt: Number.isNaN(createdAt.getTime()) ? new Date() : createdAt,
    payload: body,
  };
}
