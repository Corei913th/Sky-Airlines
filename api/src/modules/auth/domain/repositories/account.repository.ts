/** Persistence of local (email + password) credentials. */
export abstract class AccountRepository {
  /**
   * Reads the password hash of a user.
   *
   * @param userId The user's identifier.
   * @returns {Promise<string | null>} The hash, or `null` when the user has no local password.
   */
  abstract getPasswordHash(userId: string): Promise<string | null>;
}
