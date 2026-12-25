import type { AdminOverview, AdminTotals } from '@sky-airlines/contracts';

/** The sales figures of the overview, across every customer. */
export abstract class AdminOverviewRepository {
  /**
   * Sums up the sales of the last days, today included.
   *
   * @param days How many days.
   * @returns {Promise<Omit<AdminOverview, 'toHandle'>>} The figures, with one `daily` entry per day even when nothing was sold.
   */
  abstract since(days: number): Promise<Omit<AdminOverview, 'toHandle'>>;

  /**
   * Counts bookings, payment attempts and accounts, since the start.
   *
   * @returns {Promise<AdminTotals>} Zeros on an empty database; `collected` is in the platform's currency.
   */
  abstract totals(): Promise<AdminTotals>;
}
