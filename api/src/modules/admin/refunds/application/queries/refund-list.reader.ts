import type { AdminPage, AdminRefundRow, AdminRefundsQuery } from '@sky-airlines/contracts';

/** Money owed or given back: only admin routes may use it. */
export abstract class RefundListReader {
  /**
   * Lists the bookings that were cancelled, refunded, or are paid without a ticket.
   *
   * @param query Page and search on the reference or the e-mail.
   * @returns {Promise<AdminPage<AdminRefundRow>>} Those still holding money first.
   */
  abstract read(query: AdminRefundsQuery): Promise<AdminPage<AdminRefundRow>>;
}
