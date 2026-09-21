/** Persistence of one-time links that let the owner of a mailbox set a password. */
export abstract class PasswordLinkRepository {
  /** Creates the user if the email is unknown, then stores the link (only its hash). */
  abstract issue(
    email: string,
    names: { firstName?: string; lastName?: string },
    tokenHash: string,
    expiresAt: Date,
  ): Promise<void>;

  /**
   * Uses a link: sets the password, marks the email verified and revokes every session of the user.
   * Returns `false`, changing nothing, if the link is unknown, expired or already used.
   */
  abstract complete(tokenHash: string, passwordHash: string): Promise<boolean>;
}
