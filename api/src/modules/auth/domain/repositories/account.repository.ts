/** Persistence of local (email + password) credentials. */
export abstract class AccountRepository {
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
