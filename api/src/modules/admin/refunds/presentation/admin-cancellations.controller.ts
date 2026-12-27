import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { confirmCancellationSchema, type ConfirmCancellationDto } from '@sky-airlines/contracts';
import type { AuthUser } from '@/modules/shared/auth-user';
import { CurrentUser } from '@/modules/shared/decorators/current-user.decorator';
import { Roles } from '@/modules/shared/decorators/roles.decorator';
import { ZodValidationPipe } from '@/modules/shared/pipes/zod-validation.pipe';
import { ApiResponse } from '@/modules/shared/responses/api-response';
import { ConfirmCancellationHandler } from '../application/commands/confirm-cancellation.handler';
import { QuoteCancellationHandler } from '../application/commands/quote-cancellation.handler';
import { BookingMoneyReader } from '../application/queries/booking-money.reader';
import { CancellationReader } from '../application/queries/cancellation.reader';

@Controller('admin/bookings/:id')
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
export class AdminCancellationsController {
  constructor(
    private readonly cancellation: CancellationReader,
    private readonly refunds: BookingMoneyReader,
    private readonly quotes: QuoteCancellationHandler,
    private readonly confirmations: ConfirmCancellationHandler,
  ) {}

  @Get('money')
  async money(@Param('id') id: string) {
    const [cancellation, refunds] = await Promise.all([
      this.cancellation.read(id),
      this.refunds.read(id),
    ]);
    return ApiResponse.success({ cancellation, ...refunds });
  }

  @Post('cancellation/quote')
  @HttpCode(HttpStatus.NO_CONTENT)
  async quote(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    await this.quotes.execute(id, user.id);
  }

  @Post('cancellation/confirm')
  @HttpCode(HttpStatus.NO_CONTENT)
  async confirm(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
    @Body(new ZodValidationPipe(confirmCancellationSchema)) { quoteId }: ConfirmCancellationDto,
  ) {
    await this.confirmations.execute(id, quoteId, user.id);
  }
}
