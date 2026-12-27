import type { AdminAuditEntry, AdminAuditQuery, AdminPage } from '@sky-airlines/contracts';

/** The team's journal: each write adds its own entry in its transaction. */
export abstract class JournalReader {
  /**
   * Lists the entries, newest first.
   *
   * @param query Page, search on the author's e-mail, or one booking.
   * @returns {Promise<AdminPage<AdminAuditEntry>>} One page and the total of matches.
   */
  abstract read(query: AdminAuditQuery): Promise<AdminPage<AdminAuditEntry>>;
}
