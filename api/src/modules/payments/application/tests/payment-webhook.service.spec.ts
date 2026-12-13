import { UnauthorizedException } from '@nestjs/common';
import type { LoggerService } from '@/infrastructure/logger/logger';
import type { GatewayEvent, PaymentGateway } from '../../domain/payment-gateway';
import type { PaymentEventService } from '../payment-event.service';
import { PaymentWebhookService } from '../payment-webhook.service';

describe('PaymentWebhookService', () => {
  const gateway = { readWebhook: jest.fn() };
  const paymentEvents = { handle: jest.fn() };
  const logger = { warn: jest.fn() };
  const service = new PaymentWebhookService(
    gateway as unknown as PaymentGateway,
    paymentEvents as unknown as PaymentEventService,
    logger as unknown as LoggerService,
  );
  const body = Buffer.from('{}');

  beforeEach(() => jest.resetAllMocks());

  it('hands the event the gateway read to the payment events', async () => {
    const event = { id: 'evt_1' } as GatewayEvent;
    gateway.readWebhook.mockReturnValue(event);

    await service.handle(body, 'sig');

    expect(gateway.readWebhook).toHaveBeenCalledWith(body, 'sig');
    expect(paymentEvents.handle).toHaveBeenCalledWith(event);
  });

  it('is a 401, logs it, and handles nothing, when the signature is wrong', async () => {
    gateway.readWebhook.mockReturnValue(null);

    await expect(service.handle(body, 'forged')).rejects.toThrow(UnauthorizedException);
    expect(logger.warn).toHaveBeenCalledTimes(1);
    expect(paymentEvents.handle).not.toHaveBeenCalled();
  });
});
