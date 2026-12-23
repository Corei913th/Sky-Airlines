import { toGatewayEvent } from '../notchpay/notchpay-event.mapper';

const webhook = (type: string, data: Record<string, unknown> = {}, id?: string) => ({
  id,
  type,
  created_at: '2030-05-01T10:00:00Z',
  data: { reference: 'att_1', amount: 72156, currency: 'XAF', ...data },
});

describe('toGatewayEvent', () => {
  it('reads a completed payment', () => {
    expect(toGatewayEvent(webhook('payment.complete', {}, 'evt_1'))).toMatchObject({
      id: 'evt_1',
      type: 'payment.complete',
      outcome: 'succeeded',
      references: ['att_1'],
      amount: '72156',
      currency: 'XAF',
      occurredAt: new Date('2030-05-01T10:00:00Z'),
    });
  });

  it.each(['payment.failed', 'payment.canceled', 'payment.expired'])(
    'reads %s as a failure',
    (type) => {
      expect(toGatewayEvent(webhook(type))?.outcome).toBe('failed');
    },
  );

  it.each(['payment.created', 'payment.processing', 'transfer.complete', 'customer.created'])(
    'ignores %s',
    (type) => {
      expect(toGatewayEvent(webhook(type))?.outcome).toBe('ignored');
    },
  );

  it("finds our reference in `merchant_reference` and `trxref`: `reference` is NotchPay's own", () => {
    const event = toGatewayEvent(
      webhook('payment.complete', {
        reference: 'trx.test_abc',
        merchant_reference: 'attempt-uuid',
        trxref: 'attempt-uuid',
      }),
    );

    expect(event?.references).toEqual(['attempt-uuid', 'trx.test_abc']);
  });

  it('reads the type of an older payload, named `event`', () => {
    expect(
      toGatewayEvent({ event: 'payment.complete', data: { reference: 'att_1' } }),
    ).toMatchObject({
      type: 'payment.complete',
      outcome: 'succeeded',
    });
  });

  it('identifies an event that has no id by its type and reference, so a redelivery is recognised', () => {
    expect(toGatewayEvent(webhook('payment.complete'))?.id).toBe('payment.complete:att_1');
  });

  it('gives no reference for an event that is not about a payment', () => {
    expect(toGatewayEvent({ type: 'customer.created', data: {} })).toMatchObject({
      references: [],
      amount: null,
      currency: null,
    });
  });

  it('keeps the body as it came', () => {
    const body = webhook('payment.complete', {}, 'evt_1');

    expect(toGatewayEvent(body)?.payload).toBe(body);
  });

  it.each([null, 'text', {}, { data: {} }, { type: 3 }])('is not a webhook: %p', (body) => {
    expect(toGatewayEvent(body)).toBeNull();
  });
});
