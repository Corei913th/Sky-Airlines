import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Query } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import {
  adminRefundsSchema,
  type AdminRefundsQuery,
  recordRefundSchema,
  type RecordRefundDto,
} from '@sky-airlines/contracts';
import type { AuthUser } from '@/modules/shared/auth-user';
import { CurrentUser } from '@/modules/shared/decorators/current-user.decorator';
import { Roles } from '@/modules/shared/decorators/roles.decorator';
import { ZodValidationPipe } from '@/modules/shared/pipes/zod-validation.pipe';
import { ApiResponse } from '@/modules/shared/responses/api-response';
import { RecordRefundHandler } from '../application/commands/record-refund.handler';
import { RefundListReader } from '../application/queries/refund-list.reader';

@Controller('admin')
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
export class AdminRefundsController {
  constructor(
    private readonly refunds: RefundListReader,
    private readonly recording: RecordRefundHandler,
  ) {}

  @Get('refunds')
  async list(@Query(new ZodValidationPipe(adminRefundsSchema)) query: AdminRefundsQuery) {
    return ApiResponse.success(await this.refunds.read(query));
  }

  @Post('bookings/:id/refunds')
  @HttpCode(HttpStatus.NO_CONTENT)
  async refund(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
    @Body(new ZodValidationPipe(recordRefundSchema)) dto: RecordRefundDto,
  ) {
    await this.recording.execute(id, user.id, dto);
  }
}
