import type { AdminReportQuery } from '@sky-airlines/contracts';
import { Injectable } from '@nestjs/common';
import { type ReportLine, ReportLinesReader } from './report-lines.reader';

@Injectable()
export class ExportReportHandler {
  constructor(private readonly reader: ReportLinesReader) {}

  execute(query: AdminReportQuery): Promise<ReportLine[]> {
    return this.reader.read(query);
  }
}
