import { createHmac, timingSafeEqual } from 'node:crypto';

/** NotchPay signs the raw body with HMAC SHA-256, keyed by the webhook hash of the business account. An empty hash validates nothing. */
export function isValidNotchPaySignature(
  rawBody: Buffer,
  signature: string | undefined,
  webhookHash: string,
): boolean {
  if (!signature || !webhookHash) return false;

  const expected = Buffer.from(createHmac('sha256', webhookHash).update(rawBody).digest('hex'));
  const received = Buffer.from(signature);
  return expected.length === received.length && timingSafeEqual(expected, received);
}
