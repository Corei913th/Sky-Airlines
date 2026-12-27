import type { AdminReport, AdminReportQuery } from '@sky-airlines/contracts';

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

/** Figures over a period of local days, both ends included, in the platform's currency. */
export abstract class ReportRepository {
  /**
   * Sums up a period.
   *
   * @param query First and last day.
   * @returns {Promise<AdminReport>} Zeros and empty lists when nothing happened.
   */
  abstract summary(query: AdminReportQuery): Promise<AdminReport>;

  /**
   * Lists the bookings paid in a period: their totals match {@link summary}.
   *
   * @param query First and last day.
   * @returns {Promise<ReportLine[]>} Oldest payment first.
   */
  abstract lines(query: AdminReportQuery): Promise<ReportLine[]>;
}
