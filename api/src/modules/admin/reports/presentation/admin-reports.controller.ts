import { Controller, Get, Query, StreamableFile } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { adminReportSchema, type AdminReportQuery } from '@sky-airlines/contracts';
import { Roles } from '@/modules/shared/decorators/roles.decorator';
import { ZodValidationPipe } from '@/modules/shared/pipes/zod-validation.pipe';
import { ApiResponse } from '@/modules/shared/responses/api-response';
import { ExportReportHandler } from '../application/queries/export-report.handler';
import { GetReportHandler } from '../application/queries/get-report.handler';
import { toReportCsv } from './report-csv';

@Controller('admin/reports')
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
export class AdminReportsController {
  constructor(
    private readonly getReport: GetReportHandler,
    private readonly exportReport: ExportReportHandler,
  ) {}

  @Get()
  async summary(@Query(new ZodValidationPipe(adminReportSchema)) query: AdminReportQuery) {
    return ApiResponse.success(await this.getReport.execute(query));
  }

  @Get('export.csv')
  async export(@Query(new ZodValidationPipe(adminReportSchema)) query: AdminReportQuery) {
    const csv = toReportCsv(await this.exportReport.execute(query));
    return new StreamableFile(Buffer.from(csv), {
      type: 'text/csv; charset=utf-8',
      disposition: `attachment; filename="report-${query.from}-${query.to}.csv"`,
    });
  }
}
