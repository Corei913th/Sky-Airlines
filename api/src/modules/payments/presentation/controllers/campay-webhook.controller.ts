import { Controller, HttpCode, HttpStatus, Post, Req } from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import type { Request } from 'express';
import { Public } from '@/modules/shared/decorators/public.decorator';
import { ApiResponse } from '@/modules/shared/responses/api-response';
import { PaymentWebhookService } from '../../application/payment-webhook.service';

// Public, and not throttled: CamPay calls it (the app's callback must be set to POST), and its token is checked against our webhook key.
@Controller('webhooks/campay')
export class CamPayWebhookController {
  constructor(private readonly webhooks: PaymentWebhookService) {}

  @Public()
  @Post()
  @HttpCode(HttpStatus.OK)
  async receive(@Req() request: RawBodyRequest<Request>) {
    await this.webhooks.handle(request.rawBody ?? Buffer.alloc(0), undefined);
    return ApiResponse.success({ received: true });
  }
}
