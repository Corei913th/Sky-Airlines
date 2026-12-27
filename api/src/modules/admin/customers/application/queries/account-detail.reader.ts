import type { AdminUserDetail } from '@sky-airlines/contracts';

/** One account: only admin routes may use it. */
export abstract class AccountDetailReader {
  /**
   * Finds one account with what it did.
   *
   * @param id The account's identifier.
   * @returns {Promise<AdminUserDetail | null>} `null` when it does not exist; `totalPaid` is in the platform's currency.
   */
  abstract read(id: string): Promise<AdminUserDetail | null>;
}
