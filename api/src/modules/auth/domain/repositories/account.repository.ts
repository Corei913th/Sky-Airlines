import type { User } from '@/modules/users/domain/entities/user.entity';

/** Persistence of local (email + password) credentials. */
export abstract class AccountRepository {
  /** Returns the user's password hash, or `null` when the user has no local password. */
  abstract getPasswordHash(userId: string): Promise<string | null>;

  /** Creates the user and their credential atomically. Returns `false`, changing nothing, if the email is taken. */
  abstract createWithPassword(user: User, passwordHash: string): Promise<boolean>;
}
