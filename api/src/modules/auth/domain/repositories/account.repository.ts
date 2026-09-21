/** Persistence of local (email + password) credentials. */
export abstract class AccountRepository {
  /** Returns the user's password hash, or `null` when the user has no local password. */
  abstract getPasswordHash(userId: string): Promise<string | null>;
}
