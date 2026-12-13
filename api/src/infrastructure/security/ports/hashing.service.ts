/** One-way password hashing. */
export abstract class HashingService {
  /**
   * Hashes a password with a random salt.
   *
   * @param plain The password.
   * @param saltRounds Overrides the default cost factor.
   * @returns {Promise<string>} The salted hash.
   */
  abstract hash(plain: string, saltRounds?: number): Promise<string>;

  /**
   * Checks a password against a hash produced by {@link HashingService.hash}.
   *
   * @param plain The password to check.
   * @param hash The stored hash.
   * @returns {Promise<boolean>} `true` when they match.
   */
  abstract compare(plain: string, hash: string): Promise<boolean>;
}
