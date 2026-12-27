import { Injectable, UnauthorizedException } from '@nestjs/common';
import { LoggerService } from '@/infrastructure/logger/logger';
import { PaymentGateway } from '../domain/payment-gateway';
import { PaymentEventService } from './payment-event.service';

@Injectable()
export class PaymentWebhookService {
  constructor(
    private readonly gateway: PaymentGateway,
    private readonly paymentEvents: PaymentEventService,
    private readonly logger: LoggerService,
  ) {}

  async handle(rawBody: Buffer, signature: string | undefined): Promise<void> {
    const event = await this.gateway.readWebhook(rawBody, signature);
    if (!event) {
      this.logger.warn('Webhook refused: wrong signature, or a body that is not a payment event');
      throw new UnauthorizedException('Invalid webhook signature');
    }
    await this.paymentEvents.handle(event);
  }
}
