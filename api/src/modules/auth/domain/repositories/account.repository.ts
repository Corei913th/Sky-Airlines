/** What sign-in needs to know of an account: whether it is open, and its local password. */
export abstract class AccountRepository {
  /**
   * Tells whether an account may still act.
   *
   * @param userId The user's identifier.
   * @returns {Promise<boolean>} `false` when it is deactivated or does not exist.
   */
  abstract isActive(userId: string): Promise<boolean>;

  /**
   * Reads the password hash of a user.
   *
   * @param userId The user's identifier.
   * @returns {Promise<string | null>} The hash, or `null` when the user has no local password or is deactivated.
   */
  abstract getPasswordHash(userId: string): Promise<string | null>;

  /**
   * Replaces the password hash of a user who already has a local password.
   *
   * @param userId The user's identifier.
   * @param passwordHash The new hash.
   */
  abstract setPasswordHash(userId: string, passwordHash: string): Promise<void>;
}
