import type { AdminPage, AdminPaymentRow, AdminPaymentsQuery } from '@sky-airlines/contracts';

/** Reads every customer's payment attempts: only admin routes may use it. */
export abstract class AdminPaymentRepository {
  /**
   * Lists payment attempts, in the order asked (newest first by default).
   *
   * @param query The page, an optional status and method, and `q` matched on either reference or the customer's e-mail.
   * @returns {Promise<AdminPage<AdminPaymentRow>>} One page and the total that matches.
   */
  abstract list(query: AdminPaymentsQuery): Promise<AdminPage<AdminPaymentRow>>;
}
