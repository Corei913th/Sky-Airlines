import { Controller, Get, Query, StreamableFile } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { adminReportSchema, type AdminReportQuery } from '@sky-airlines/contracts';
import { Roles } from '@/modules/shared/decorators/roles.decorator';
import { ZodValidationPipe } from '@/modules/shared/pipes/zod-validation.pipe';
import { ApiResponse } from '@/modules/shared/responses/api-response';
import { ReportRepository } from '../../domain/repositories/report.repository';
import { toReportCsv } from './report-csv';

@Controller('admin/reports')
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
export class AdminReportsController {
  constructor(private readonly reports: ReportRepository) {}

  @Get()
  async summary(@Query(new ZodValidationPipe(adminReportSchema)) query: AdminReportQuery) {
    return ApiResponse.success(await this.reports.summary(query));
  }

  @Get('export.csv')
  async export(@Query(new ZodValidationPipe(adminReportSchema)) query: AdminReportQuery) {
    const csv = toReportCsv(await this.reports.lines(query));
    return new StreamableFile(Buffer.from(csv), {
      type: 'text/csv; charset=utf-8',
      disposition: `attachment; filename="report-${query.from}-${query.to}.csv"`,
    });
  }
}
