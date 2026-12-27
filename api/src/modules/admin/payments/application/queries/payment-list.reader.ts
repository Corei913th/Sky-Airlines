import type { AdminPage, AdminPaymentRow, AdminPaymentsQuery } from '@sky-airlines/contracts';

/** Every customer's payment attempts: only admin routes may use it. */
export abstract class PaymentListReader {
  /**
   * Lists payment attempts, in the order asked (newest first by default).
   *
   * @param query The page, an optional status and method, `mismatch`, and `q` matched on either reference or the customer's e-mail.
   * @returns {Promise<AdminPage<AdminPaymentRow>>} One page and the total that matches.
   */
  abstract read(query: AdminPaymentsQuery): Promise<AdminPage<AdminPaymentRow>>;
}
