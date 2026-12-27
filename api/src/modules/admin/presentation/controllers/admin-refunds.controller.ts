import { Controller, Get, Query } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { adminRefundsSchema, type AdminRefundsQuery } from '@sky-airlines/contracts';
import { Roles } from '@/modules/shared/decorators/roles.decorator';
import { ZodValidationPipe } from '@/modules/shared/pipes/zod-validation.pipe';
import { ApiResponse } from '@/modules/shared/responses/api-response';
import { RefundRepository } from '../../domain/repositories/refund.repository';

@Controller('admin/refunds')
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
export class AdminRefundsController {
  constructor(private readonly refunds: RefundRepository) {}

  @Get()
  async list(@Query(new ZodValidationPipe(adminRefundsSchema)) query: AdminRefundsQuery) {
    return ApiResponse.success(await this.refunds.list(query));
  }
}
