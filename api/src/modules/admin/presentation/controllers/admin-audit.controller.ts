import { Controller, Get, Query } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { adminAuditSchema, type AdminAuditQuery } from '@sky-airlines/contracts';
import { Roles } from '@/modules/shared/decorators/roles.decorator';
import { ZodValidationPipe } from '@/modules/shared/pipes/zod-validation.pipe';
import { ApiResponse } from '@/modules/shared/responses/api-response';
import { AuditRepository } from '../../domain/repositories/audit.repository';

@Controller('admin/journal')
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
export class AdminAuditController {
  constructor(private readonly audit: AuditRepository) {}

  @Get()
  async list(@Query(new ZodValidationPipe(adminAuditSchema)) query: AdminAuditQuery) {
    return ApiResponse.success(await this.audit.list(query));
  }
}
