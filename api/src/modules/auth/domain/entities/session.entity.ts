/** A login session, looked up by the hash of its refresh token. */
export interface Session {
  id: string;
  userId: string;
  expiresAt: Date;
  isRevoked: boolean;
}

/** What is needed to open a session. */
export interface NewSession {
  userId: string;
  /** SHA-256 of the refresh token; the token itself is never stored. */
  tokenHash: string;
  expiresAt: Date;
  userAgent?: string;
  ipAddress?: string;
}
