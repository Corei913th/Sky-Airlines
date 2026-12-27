import { Controller, Get, NotFoundException, Param, Query } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { adminPaymentsSchema, type AdminPaymentsQuery } from '@sky-airlines/contracts';
import { Roles } from '@/modules/shared/decorators/roles.decorator';
import { ZodValidationPipe } from '@/modules/shared/pipes/zod-validation.pipe';
import { ApiResponse } from '@/modules/shared/responses/api-response';
import { PaymentDetailReader } from '../application/queries/payment-detail.reader';
import { PaymentListReader } from '../application/queries/payment-list.reader';

@Controller('admin/payments')
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
export class AdminPaymentsController {
  constructor(
    private readonly payments: PaymentListReader,
    private readonly payment: PaymentDetailReader,
  ) {}

  @Get()
  async list(@Query(new ZodValidationPipe(adminPaymentsSchema)) query: AdminPaymentsQuery) {
    return ApiResponse.success(await this.payments.read(query));
  }

  @Get(':reference')
  async get(@Param('reference') reference: string) {
    const found = await this.payment.read(reference);
    if (!found) throw new NotFoundException('Payment not found');
    return ApiResponse.success(found);
  }
}
