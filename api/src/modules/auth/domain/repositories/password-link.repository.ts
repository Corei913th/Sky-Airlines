/** Persistence of one-time links that let the owner of a mailbox set a password. */
export abstract class PasswordLinkRepository {
  /**
   * Creates the user if the email is unknown, then stores the link (only its hash).
   * Returns `false`, storing nothing, when the address already has `maxPending` live links.
   */
  abstract issue(
    email: string,
    names: { firstName?: string; lastName?: string },
    tokenHash: string,
    expiresAt: Date,
    maxPending: number,
  ): Promise<boolean>;

  /**
   * Uses a link: sets the password, marks the email verified and revokes every session of the user.
   * Returns `false`, changing nothing, if the link is unknown, expired or already used.
   */
  abstract complete(tokenHash: string, passwordHash: string): Promise<boolean>;

  /** Deletes expired tokens, then client accounts that never verified their email or got a credential. */
  abstract purge(): Promise<void>;
}
