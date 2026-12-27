import type { AdminOverview } from '@sky-airlines/contracts';

/** The sales figures of the last days, across every customer. */
export abstract class OverviewReader {
  /**
   * Sums up the sales of the last days, today included.
   *
   * @param days How many days.
   * @returns {Promise<Omit<AdminOverview, 'toHandle'>>} The figures, with one `daily` entry per day even when nothing was sold.
   */
  abstract read(days: number): Promise<Omit<AdminOverview, 'toHandle'>>;
}
