import { UserRole } from '@prisma/client';
import { Roles } from '@/modules/shared/decorators/roles.decorator';
import { Body, Controller, HttpCode, HttpStatus, Param, Post, UseGuards } from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { paySchema, type PayDto } from '@sky-airlines/contracts';
import type { AuthUser } from '@/modules/shared/auth-user';
import { CurrentUser } from '@/modules/shared/decorators/current-user.decorator';
import { ZodValidationPipe } from '@/modules/shared/pipes/zod-validation.pipe';
import { ApiResponse } from '@/modules/shared/responses/api-response';
import { PaymentAbandonService } from '../../application/payment-abandon.service';
import { PaymentVerificationService } from '../../application/payment-verification.service';
import { PaymentService } from '../../application/payment.service';

// Any signed-in user, for their own bookings only. Both routes cost a call to the payment provider.
@Roles(UserRole.CLIENT)
@Controller('bookings')
@UseGuards(ThrottlerGuard)
@Throttle({ default: { limit: 5, ttl: 60_000 } })
export class PaymentsController {
  constructor(
    private readonly payments: PaymentService,
    private readonly verification: PaymentVerificationService,
    private readonly abandonment: PaymentAbandonService,
  ) {}

  // A card sends the payer to the provider's page; mobile money charges the phone directly, with no page.
  @Post(':id/pay')
  @HttpCode(HttpStatus.OK)
  async pay(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(paySchema)) dto: PayDto,
  ) {
    return ApiResponse.success(await this.payments.pay(user.id, id, dto));
  }

  @Post(':id/pay/abandon')
  @HttpCode(HttpStatus.OK)
  async abandon(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return ApiResponse.success(await this.abandonment.abandon(user.id, id));
  }

  // The page the payer returns to calls this, then reads the booking until it is CONFIRMED.
  @Post(':id/pay/verify')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  async verify(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return ApiResponse.success(await this.verification.verify(user.id, id));
  }
}
