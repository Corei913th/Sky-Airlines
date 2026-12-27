import type { AdminReport, AdminReportQuery } from '@sky-airlines/contracts';
import { Injectable } from '@nestjs/common';
import { ReportSummaryReader } from './report-summary.reader';

@Injectable()
export class GetReportHandler {
  constructor(private readonly reader: ReportSummaryReader) {}

  execute(query: AdminReportQuery): Promise<AdminReport> {
    return this.reader.read(query);
  }
}
