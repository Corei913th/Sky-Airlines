/** Persistence of one-time links that let the owner of a mailbox set a password. */
export abstract class PasswordLinkRepository {
  /**
   * Creates the user if the email is unknown, then stores the link (only its hash).
   *
   * @param email The normalized email address.
   * @param names Optional names, used only when the user is created.
   * @param tokenHash The SHA-256 of the link's token.
   * @param expiresAt When the link stops working.
   * @param maxPending How many unused, unexpired links the address may hold at once.
   * @returns {Promise<boolean>} `false`, with nothing stored, when the address already has `maxPending` live links.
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
   *
   * @param tokenHash The SHA-256 of the link's token.
   * @param passwordHash The hash of the password to set.
   * @returns {Promise<boolean>} `false`, with nothing changed, if the link is unknown, expired or already used.
   */
  abstract complete(tokenHash: string, passwordHash: string): Promise<boolean>;

  /**
   * Deletes expired tokens, then client accounts that never verified their email or got a credential.
   *
   * @returns {Promise<void>} Resolves when both deletions are done.
   */
  abstract purge(): Promise<void>;
}
