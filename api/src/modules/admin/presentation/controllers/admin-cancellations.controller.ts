import {
  Body,
  ConflictException,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UnprocessableEntityException,
} from '@nestjs/common';
import { UserRole } from '@prisma/client';
import {
  confirmCancellationSchema,
  recordRefundSchema,
  type ConfirmCancellationDto,
  type RecordRefundDto,
} from '@sky-airlines/contracts';
import { LoggerService } from '@/infrastructure/logger/logger';
import type { AuthUser } from '@/modules/shared/auth-user';
import { CurrentUser } from '@/modules/shared/decorators/current-user.decorator';
import { Roles } from '@/modules/shared/decorators/roles.decorator';
import { ZodValidationPipe } from '@/modules/shared/pipes/zod-validation.pipe';
import { ApiResponse } from '@/modules/shared/responses/api-response';
import { CancellationService } from '../../application/services/cancellation.service';
import { CancellationRepository } from '../../domain/repositories/cancellation.repository';
import { RefundOutcome, RefundRepository } from '../../domain/repositories/refund.repository';

@Controller('admin/bookings/:id')
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
export class AdminCancellationsController {
  constructor(
    private readonly cancellation: CancellationService,
    private readonly cancellations: CancellationRepository,
    private readonly refunds: RefundRepository,
    private readonly logger: LoggerService,
  ) {}

  @Get('money')
  async money(@Param('id') id: string) {
    const [cancellation, refunds] = await Promise.all([
      this.cancellations.find(id),
      this.refunds.of(id),
    ]);
    return ApiResponse.success({ cancellation, ...refunds });
  }

  @Post('cancellation/quote')
  @HttpCode(HttpStatus.NO_CONTENT)
  async quote(@Param('id') id: string) {
    await this.cancellation.quote(id);
  }

  @Post('cancellation/confirm')
  @HttpCode(HttpStatus.NO_CONTENT)
  async confirm(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
    @Body(new ZodValidationPipe(confirmCancellationSchema)) { quoteId }: ConfirmCancellationDto,
  ) {
    await this.cancellation.confirm(id, quoteId, user.id);
  }

  @Post('refunds')
  @HttpCode(HttpStatus.NO_CONTENT)
  async refund(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
    @Body(new ZodValidationPipe(recordRefundSchema)) dto: RecordRefundDto,
  ) {
    const outcome = await this.refunds.record(id, user.id, dto);
    if (outcome === RefundOutcome.DUPLICATE) {
      throw new ConflictException('This refund is already recorded');
    }
    if (outcome === RefundOutcome.TOO_MUCH) {
      throw new UnprocessableEntityException('More than what is left to refund');
    }
    this.logger.info('A refund was recorded', { bookingId: id, by: user.id, amount: dto.amount });
  }
}
