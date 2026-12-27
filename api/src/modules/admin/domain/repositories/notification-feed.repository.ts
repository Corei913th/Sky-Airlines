import type { AdminNotification } from '@sky-airlines/contracts';

/** What happened to the money and the tickets, across every customer. */
export abstract class NotificationFeedRepository {
  /**
   * Lists the payments, cancellations and refunds after an instant; cases are not in it.
   *
   * @param since Only what happened after.
   * @returns {Promise<AdminNotification[]>} Newest first, at most 200.
   */
  abstract since(since: Date): Promise<AdminNotification[]>;
}
