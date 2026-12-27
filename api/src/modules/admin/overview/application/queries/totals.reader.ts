import type { AdminTotals } from '@sky-airlines/contracts';

/** The counters shown above the admin lists. */
export abstract class TotalsReader {
  /**
   * Counts bookings, payment attempts and accounts, since the start.
   *
   * @returns {Promise<AdminTotals>} Zeros on an empty database; `collected` is in the platform's currency.
   */
  abstract read(): Promise<AdminTotals>;
}
