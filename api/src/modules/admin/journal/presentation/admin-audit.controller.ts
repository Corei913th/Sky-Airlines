import { Controller, Get, Query } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { adminAuditSchema, type AdminAuditQuery } from '@sky-airlines/contracts';
import { Roles } from '@/modules/shared/decorators/roles.decorator';
import { ZodValidationPipe } from '@/modules/shared/pipes/zod-validation.pipe';
import { ApiResponse } from '@/modules/shared/responses/api-response';
import { JournalReader } from '../application/queries/journal.reader';

@Controller('admin/journal')
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
export class AdminAuditController {
  constructor(private readonly journal: JournalReader) {}

  @Get()
  async list(@Query(new ZodValidationPipe(adminAuditSchema)) query: AdminAuditQuery) {
    return ApiResponse.success(await this.journal.read(query));
  }
}
