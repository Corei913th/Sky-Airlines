import type { AdminReportQuery } from '@sky-airlines/contracts';

/** One paid booking of a period, as accounting reads it. */
export interface ReportLine {
  paidOn: string;
  reference: string;
  email: string;
  route: string;
  status: string;
  paid: string;
  refunded: string;
  fee: string;
  currency: string;
}

/** The detail behind a period's figures. */
export abstract class ReportLinesReader {
  /**
   * Lists the bookings paid in a period: their totals match the summary's.
   *
   * @param query First and last day.
   * @returns {Promise<ReportLine[]>} Oldest payment first.
   */
  abstract read(query: AdminReportQuery): Promise<ReportLine[]>;
}
