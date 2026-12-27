import type { AdminReport, AdminReportQuery } from '@sky-airlines/contracts';

/** A period's figures, both days included, in the platform's currency. */
export abstract class ReportSummaryReader {
  /**
   * Sums up a period.
   *
   * @param query First and last day.
   * @returns {Promise<AdminReport>} Zeros and empty lists when nothing happened.
   */
  abstract read(query: AdminReportQuery): Promise<AdminReport>;
}
