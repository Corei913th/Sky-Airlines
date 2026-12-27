import type {
  AdminPage,
  AdminUser,
  AdminUserDetail,
  AdminUsersQuery,
  UserRole,
} from '@sky-airlines/contracts';

/** Every account and its role: only admin routes may use it. */
export abstract class AdminUserRepository {
  /**
   * Lists accounts, in the order asked (newest first by default).
   *
   * @param query The page, and `q` matched on the name, e-mail or a trip's phone.
   * @returns {Promise<AdminPage<AdminUser>>} One page and the total that matches.
   */
  abstract list(query: AdminUsersQuery): Promise<AdminPage<AdminUser>>;

  /**
   * Finds one account with what it did.
   *
   * @param id The account's identifier.
   * @returns {Promise<AdminUserDetail | null>} `null` when it does not exist; `totalPaid` is in the platform's currency.
   */
  abstract findById(id: string): Promise<AdminUserDetail | null>;

  /**
   * Closes or reopens a customer's account, atomically. Closing ends its sessions and voids its links.
   *
   * @param id The account's identifier.
   * @param active Whether it can be used.
   * @param authorId Who asks, for the journal.
   * @returns {Promise<boolean>} `false`, changing nothing, when it is not a customer's account.
   */
  abstract setActive(id: string, active: boolean, authorId: string): Promise<boolean>;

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
   * @param authorId Who asks, for the journal.
   * @returns {Promise<boolean>} `false` when the account does not exist or is deactivated.
   */
  abstract setRole(id: string, role: UserRole, authorId: string): Promise<boolean>;

  /**
   * Tells whether an account ever booked: such an account is a customer's.
   *
   * @param id The account's identifier.
   * @returns {Promise<boolean>} `false` also when the account does not exist.
   */
  abstract hasBookings(id: string): Promise<boolean>;

  /**
   * Reads what the super admin currently signs in with.
   *
   * @param email The account's e-mail.
   * @returns {Promise<string | null>} `null` when there is no such account or password.
   */
  abstract passwordHashOf(email: string): Promise<string | null>;

  /**
   * Makes this account the only super admin and takes the team role from every account that booked,
   * atomically. Accounts that lose a role, and this one when its password changes, are signed out.
   *
   * @param email The super admin's e-mail; the account is created when missing.
   * @param newPasswordHash The password to set, or `null` to keep the current one.
   * @returns {Promise<boolean>} `false`, changing nothing, when this account has bookings.
   */
  abstract installSuperAdmin(email: string, newPasswordHash: string | null): Promise<boolean>;
}
