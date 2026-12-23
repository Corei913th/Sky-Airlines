import type { EventEmitter2 } from '@nestjs/event-emitter';
import type { LoggerService } from '@/infrastructure/logger/logger';
import { PaymentSucceeded } from '../../domain/events/payment-succeeded.event';
import type { GatewayEvent } from '../../domain/payment-gateway';
import type { PaymentSettlementRepository } from '../../domain/payment-settlement.repository';
import { PaymentEventService } from '../payment-event.service';

const attempt = {
  id: 'a1',
  paymentId: 'p1',
  bookingId: 'b1',
  amount: { amount: '72156', currency: 'XAF' },
};

const event = (overrides: Partial<GatewayEvent> = {}): GatewayEvent => ({
  id: 'evt_1',
  type: 'payment.complete',
  outcome: 'succeeded',
  references: ['att_1', 'trx.1'],
  amount: '72156',
  currency: 'XAF',
  occurredAt: new Date(0),
  payload: {},
  ...overrides,
});

describe('PaymentEventService', () => {
  const settlements = { findAttempt: jest.fn(), apply: jest.fn() };
  const events = { emit: jest.fn() };
  const logger = { warn: jest.fn(), error: jest.fn() };
  const service = new PaymentEventService(
    settlements as unknown as PaymentSettlementRepository,
    events as unknown as EventEmitter2,
    logger as unknown as LoggerService,
  );

  beforeEach(() => {
    jest.resetAllMocks();
    settlements.findAttempt.mockResolvedValue(attempt);
    settlements.apply.mockResolvedValue('succeeded');
  });

  it('applies a success and announces that the booking is paid', async () => {
    await service.handle(event());

    expect(settlements.findAttempt).toHaveBeenCalledWith(['att_1', 'trx.1']);
    expect(settlements.apply).toHaveBeenCalledWith(event(), attempt);
    expect(events.emit).toHaveBeenCalledWith(PaymentSucceeded.name, new PaymentSucceeded('b1'));
  });

  /**
   * What: the provider takes a second payment for a paid booking.
   * Objective: a human is told to refund it, and the booking is not confirmed again.
   */
  it('alerts to refund a booking paid twice, without announcing a payment', async () => {
    settlements.apply.mockResolvedValue('paid_twice');

    await service.handle(event());

    expect(logger.error).toHaveBeenCalledWith(
      'A booking was paid twice: refund this payment by hand',
      undefined,
      { bookingId: 'b1', references: ['att_1', 'trx.1'], amount: attempt.amount },
    );
    expect(events.emit).not.toHaveBeenCalled();
  });

  it.each(['duplicate', 'ignored', 'failed'] as const)(
    'does not announce a payment when applying the event gave %s',
    async (outcome) => {
      settlements.apply.mockResolvedValue(outcome);

      await service.handle(event());

      expect(events.emit).not.toHaveBeenCalled();
    },
  );

  it('does nothing for an event that is not about a payment', async () => {
    await service.handle(event({ references: [] }));

    expect(settlements.findAttempt).not.toHaveBeenCalled();
  });

  it('does not fail, so that the provider stops retrying, for a payment it does not know, and logs it', async () => {
    settlements.findAttempt.mockResolvedValue(null);

    await expect(service.handle(event())).resolves.toBeUndefined();
    expect(settlements.apply).not.toHaveBeenCalled();
    expect(logger.warn).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['less than the price', { amount: '50000', currency: 'XAF' }],
    ['another currency', { amount: '72156', currency: 'EUR' }],
    ['no amount', { amount: null, currency: 'XAF' }],
  ])('does not take a success for %s as one', async (_name, paid) => {
    settlements.apply.mockImplementation((applied: GatewayEvent) =>
      Promise.resolve(applied.outcome),
    );

    await service.handle(event(paid));

    expect(settlements.apply).toHaveBeenCalledWith(
      expect.objectContaining({ outcome: 'ignored' }),
      attempt,
    );
    expect(events.emit).not.toHaveBeenCalled();
    expect(logger.error).toHaveBeenCalledTimes(1);
  });

  it('takes a success for more than the price as one: the gateway may add its fees', async () => {
    await service.handle(event({ amount: '73000' }));

    expect(events.emit).toHaveBeenCalledTimes(1);
  });

  it('applies a failure as it is, whatever the amount', async () => {
    settlements.apply.mockResolvedValue('failed');

    await service.handle(event({ outcome: 'failed', amount: null, currency: null }));

    expect(settlements.apply).toHaveBeenCalledWith(
      expect.objectContaining({ outcome: 'failed' }),
      attempt,
    );
    expect(logger.error).not.toHaveBeenCalled();
  });
});
