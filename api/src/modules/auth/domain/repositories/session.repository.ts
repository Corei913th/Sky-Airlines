import type { NewSession, Session } from '../entities/session.entity';

/** Persistence of login sessions. */
export abstract class SessionRepository {
  /**
   * Stores a new session.
   *
   * @param data The session, holding only the hash of its refresh token.
   * @returns {Promise<void>} Resolves when the session is stored.
   */
  abstract create(data: NewSession): Promise<void>;

  /**
   * Finds a session by the hash of its refresh token. Expiry and revocation are the caller's concern.
   *
   * @param tokenHash The SHA-256 of the refresh token.
   * @returns {Promise<Session | null>} The matching session; `null` also when its account is deactivated.
   */
  abstract findByTokenHash(tokenHash: string): Promise<Session | null>;

  /**
   * Replaces the token hash and pushes the expiry (refresh-token rotation).
   *
   * @param id The session's identifier.
   * @param tokenHash The SHA-256 of the new refresh token.
   * @param expiresAt The new expiry.
   * @returns {Promise<void>} Resolves when the session is updated.
   */
  abstract rotate(id: string, tokenHash: string, expiresAt: Date): Promise<void>;

  /**
   * Revokes the session holding this token hash; does nothing if there is none.
   *
   * @param tokenHash The SHA-256 of the refresh token.
   * @returns {Promise<void>} Resolves when the session is revoked.
   */
  abstract revoke(tokenHash: string): Promise<void>;

  /**
   * Revokes every session of a user except one.
   *
   * @param userId The user's identifier.
   * @param keepTokenHash The session to keep, or `undefined` to revoke them all.
   */
  abstract revokeOthers(userId: string, keepTokenHash: string | undefined): Promise<void>;
}
