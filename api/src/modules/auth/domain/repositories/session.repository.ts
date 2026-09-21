import type { NewSession, Session } from '../entities/session.entity';

/** Persistence of login sessions. */
export abstract class SessionRepository {
  abstract create(data: NewSession): Promise<void>;

  /** Returns the matching session or `null`. Expiry and revocation are the caller's concern. */
  abstract findByTokenHash(tokenHash: string): Promise<Session | null>;

  /** Replaces the token hash and pushes the expiry (refresh-token rotation). */
  abstract rotate(id: string, tokenHash: string, expiresAt: Date): Promise<void>;

  /** Revokes the session with this token hash; does nothing if there is none. */
  abstract revoke(tokenHash: string): Promise<void>;
}
