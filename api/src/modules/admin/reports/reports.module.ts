import { Module } from '@nestjs/common';
import { ExportReportHandler } from './application/queries/export-report.handler';
import { GetReportHandler } from './application/queries/get-report.handler';
import { ReportLinesReader } from './application/queries/report-lines.reader';
import { ReportSummaryReader } from './application/queries/report-summary.reader';
import { PrismaReportLinesReader } from './infrastructure/readers/prisma-report-lines.reader';
import { PrismaReportSummaryReader } from './infrastructure/readers/prisma-report-summary.reader';
import { AdminReportsController } from './presentation/admin-reports.controller';

@Module({
  controllers: [AdminReportsController],
  providers: [
    GetReportHandler,
    ExportReportHandler,
    { provide: ReportSummaryReader, useClass: PrismaReportSummaryReader },
    { provide: ReportLinesReader, useClass: PrismaReportLinesReader },
  ],
})
export class ReportsModule {}
