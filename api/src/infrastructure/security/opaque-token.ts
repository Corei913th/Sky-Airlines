import { createHash, randomBytes } from 'node:crypto';

/** A 256-bit random secret, safe to put in a URL or a cookie. */
export const generateToken = (): string => randomBytes(32).toString('base64url');

/** What is stored in the database instead of the token itself. */
export const hashToken = (token: string): string =>
  createHash('sha256').update(token).digest('hex');
