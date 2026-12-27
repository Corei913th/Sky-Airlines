import type { AdminPage, AdminUser, AdminUsersQuery } from '@sky-airlines/contracts';

/** Every account: only admin routes may use it. */
export abstract class AccountListReader {
  /**
   * Lists accounts, in the order asked (newest first by default).
   *
   * @param query The page, and `q` matched on the name, e-mail or a trip's phone.
   * @returns {Promise<AdminPage<AdminUser>>} One page and the total that matches.
   */
  abstract read(query: AdminUsersQuery): Promise<AdminPage<AdminUser>>;
}
