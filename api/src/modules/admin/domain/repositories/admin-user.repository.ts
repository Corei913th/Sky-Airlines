import type { AdminPage, AdminUser, AdminUsersQuery, UserRole } from '@sky-airlines/contracts';

/** Every account and its role: only admin routes may use it. */
export abstract class AdminUserRepository {
  /**
   * Lists accounts, in the order asked (newest first by default).
   *
   * @param query The page, and `q` matched on the name or e-mail.
   * @returns {Promise<AdminPage<AdminUser>>} One page and the total that matches.
   */
  abstract list(query: AdminUsersQuery): Promise<AdminPage<AdminUser>>;

  /**
   * Reads the role as it is now, not as an access token still says it.
   *
   * @param id The account's identifier.
   * @returns {Promise<boolean>} Whether the account is a super admin.
   */
  abstract isSuperAdmin(id: string): Promise<boolean>;

  /**
   * Gives an account a role.
   *
   * @param id The account's identifier.
   * @param role The new role.
   * @returns {Promise<boolean>} `false` when the account does not exist.
   */
  abstract setRole(id: string, role: UserRole): Promise<boolean>;
}
