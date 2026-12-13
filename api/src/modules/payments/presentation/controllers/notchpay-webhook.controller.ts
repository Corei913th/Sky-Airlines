import { Controller, Headers, HttpCode, HttpStatus, Post, Req } from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import type { Request } from 'express';
import { Public } from '@/modules/shared/decorators/public.decorator';
import { ApiResponse } from '@/modules/shared/responses/api-response';
import { PaymentWebhookService } from '../../application/payment-webhook.service';

// Public, and not throttled: NotchPay calls it, and only a body signed with our webhook hash is believed.
@Controller('webhooks/notchpay')
export class NotchPayWebhookController {
  constructor(private readonly webhooks: PaymentWebhookService) {}

  @Public()
  @Post()
  @HttpCode(HttpStatus.OK)
  async receive(
    @Req() request: RawBodyRequest<Request>,
    @Headers('x-notch-signature') signature: string | undefined,
  ) {
    await this.webhooks.handle(request.rawBody ?? Buffer.alloc(0), signature);
    return ApiResponse.success({ received: true });
  }
}
