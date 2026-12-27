import { BadGatewayException } from '@nestjs/common';
import type { LoggerService } from '@/infrastructure/logger/logger';
import type { GatewayEvent, PaymentGateway } from '../../domain/payment-gateway';
import type { PaymentSettlementRepository } from '../../domain/payment-settlement.repository';
import type { PaymentEventService } from '../payment-event.service';
import { PaymentReconciliationService } from '../payment-reconciliation.service';

describe('PaymentReconciliationService', () => {
  const settlements = {
    findStaleProviderReferences: jest.fn(),
    failUnstarted: jest.fn(),
    failForgotten: jest.fn(),
  };
  const gateway = { retrieve: jest.fn() };
  const paymentEvents = { handle: jest.fn() };
  const logger = { warn: jest.fn() };
  const service = new PaymentReconciliationService(
    settlements as unknown as PaymentSettlementRepository,
    gateway as unknown as PaymentGateway,
    paymentEvents as unknown as PaymentEventService,
    logger as unknown as LoggerService,
  );

  beforeEach(() => {
    jest.resetAllMocks();
    settlements.findStaleProviderReferences.mockResolvedValue(['trx.1', 'trx.2']);
  });

  it('asks the provider about the attempts under way for more than two minutes, and handles what it says like a webhook', async () => {
    const event = { id: 'poll:trx.1:complete' } as GatewayEvent;
    gateway.retrieve.mockResolvedValueOnce(event).mockResolvedValueOnce(event);

    await service.reconcile();
    const after = Date.now();

    const [startedBefore, limit] = settlements.findStaleProviderReferences.mock.calls[0] as [
      Date,
      number,
    ];
    expect(after - startedBefore.getTime()).toBeGreaterThanOrEqual(2 * 60_000);
    expect(limit).toBe(25);
    expect(gateway.retrieve.mock.calls).toEqual([['trx.1'], ['trx.2']]);
    expect(paymentEvents.handle).toHaveBeenCalledTimes(2);
  });

  it('goes on with the next payment, and logs, when the provider fails for one', async () => {
    gateway.retrieve
      .mockRejectedValueOnce(new BadGatewayException('down'))
      .mockResolvedValueOnce({ id: 'poll:trx.2:complete' });

    await expect(service.reconcile()).resolves.toBeUndefined();

    expect(logger.warn).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ reference: 'trx.1' }),
    );
    expect(paymentEvents.handle).toHaveBeenCalledTimes(1);
  });

  /**
   * What: attempts that never got a provider reference.
   * Objective: a crash while starting a payment must not lock the booking for ever.
   */
  it('ends the stale attempts the provider never started', async () => {
    settlements.findStaleProviderReferences.mockResolvedValue([]);

    await service.reconcile();

    const [before] = settlements.failUnstarted.mock.calls[0] as [Date];
    expect(Date.now() - before.getTime()).toBeGreaterThanOrEqual(2 * 60_000);
  });

  /**
   * The provider does not know a payment (a card page nobody opened).
   * Objective: it is given up only once it is an hour old, so the booking can be paid again.
   */
  it('gives up what the provider still does not know after an hour', async () => {
    gateway.retrieve.mockResolvedValue(null);

    await service.reconcile();

    const [reference, before] = settlements.failForgotten.mock.calls[0] as [string, Date];
    expect(reference).toBe('trx.1');
    expect(Date.now() - before.getTime()).toBeGreaterThanOrEqual(60 * 60_000);
  });

  it('logs a payment the provider does not know', async () => {
    gateway.retrieve.mockResolvedValue(null);

    await service.reconcile();

    expect(paymentEvents.handle).not.toHaveBeenCalled();
    expect(logger.warn).toHaveBeenCalledTimes(2);
  });

  it('asks nobody when no attempt is waiting', async () => {
    settlements.findStaleProviderReferences.mockResolvedValue([]);

    await service.reconcile();

    expect(gateway.retrieve).not.toHaveBeenCalled();
  });
});
