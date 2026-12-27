import type { AdminPaymentDetail } from '@sky-airlines/contracts';

/** One payment attempt of any customer: only admin routes may use it. */
export abstract class PaymentDetailReader {
  /**
   * Finds one attempt, with its booking, the provider's events and the other tries.
   *
   * @param reference Our reference of the attempt.
   * @returns {Promise<AdminPaymentDetail | null>} `null` when there is no such attempt.
   */
  abstract read(reference: string): Promise<AdminPaymentDetail | null>;
}
