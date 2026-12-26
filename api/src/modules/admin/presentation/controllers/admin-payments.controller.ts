import { Controller, Get, NotFoundException, Param, Query } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { adminPaymentsSchema, type AdminPaymentsQuery } from '@sky-airlines/contracts';
import { Roles } from '@/modules/shared/decorators/roles.decorator';
import { ZodValidationPipe } from '@/modules/shared/pipes/zod-validation.pipe';
import { ApiResponse } from '@/modules/shared/responses/api-response';
import { AdminPaymentRepository } from '../../domain/repositories/admin-payment.repository';

@Controller('admin/payments')
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
export class AdminPaymentsController {
  constructor(private readonly payments: AdminPaymentRepository) {}

  @Get()
  async list(@Query(new ZodValidationPipe(adminPaymentsSchema)) query: AdminPaymentsQuery) {
    return ApiResponse.success(await this.payments.list(query));
  }

  @Get(':reference')
  async get(@Param('reference') reference: string) {
    const payment = await this.payments.findByReference(reference);
    if (!payment) throw new NotFoundException('Payment not found');
    return ApiResponse.success(payment);
  }
}
