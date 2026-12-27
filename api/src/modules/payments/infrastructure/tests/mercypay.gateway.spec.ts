import { createHmac } from 'node:crypto';
import { BadGatewayException, UnprocessableEntityException } from '@nestjs/common';
import { ENV } from '@/config/env';
import { MercyPayGateway } from '../mercypay/mercypay.gateway';
import type { MercyPayClient } from '../mercypay/mercypay.client';

describe('MercyPayGateway', () => {
  const get = jest.fn();
  const post = jest.fn();
  const gateway = new MercyPayGateway({ get, post } as unknown as MercyPayClient);
  const payment = {
    reference: 'att_1',
    bookingId: 'b1',
    amount: { amount: '567090', currency: 'XAF' },
    email: 'ada@example.com',
    name: 'Ada Lovelace',
    method: 'CARD' as const,
  };
  const session = (status: string, paid?: string) => ({
    data: {
      id: 'cs_1',
      status,
      amount: 567090,
      currency: 'XAF',
      payment: paid ? { id: 'pay_1', status: paid } : null,
      metadata: { reference: 'att_1' },
    },
  });
  const now = () => Math.floor(Date.now() / 1000);
  const sign = (body: string, secret = 'whsec_test', time = now()) =>
    `t=${time},v1=${createHmac('sha256', secret).update(`${time}.${body}`).digest('hex')}`;
  const notice = JSON.stringify({
    id: 'evt_1',
    type: 'payment.succeeded',
    data: { id: 'pay_1', checkout_session: 'cs_1' },
  });

  beforeEach(() => {
    jest.resetAllMocks();
    ENV.MERCYPAY_WEBHOOK_SECRET = 'whsec_test';
    ENV.FRONTEND_URL = 'https://shop.example.com';
    ENV.MERCYPAY_SECRET_KEY = 'mp_sandbox_test';
    ENV.MERCYPAY_SANDBOX_MTN_PHONE = '';
    ENV.MERCYPAY_SANDBOX_ORANGE_PHONE = '';
  });

  /**
   * A card payment and a phone payment.
   * Objective: each goes to its own endpoint, with our reference as idempotency key and metadata.
   */
  it('opens a page for a card and charges a phone directly', async () => {
    post.mockResolvedValueOnce({ data: { id: 'cs_1', client_secret: 'cs_1_secret_a' } });
    post.mockResolvedValueOnce({ data: { id: 'pay_1' } });

    const page = await gateway.initialize(payment);
    const reference = await gateway.charge(
      { ...payment, providerReference: 'att_1' },
      { operator: 'ORANGE', phone: '+237693456789' },
    );

    expect(page).toEqual({
      providerReference: 'cs_1',
      authorizationUrl: 'https://mercy-pay.com/integre/v1/paiement?client_secret=cs_1_secret_a',
    });
    expect(reference).toBe('pay_1');
    expect(post.mock.calls[0]).toEqual([
      '/checkout_sessions',
      expect.objectContaining({
        amount: 567090,
        payer_name: 'Ada Lovelace',
        payment_method_types: ['card'],
        ui_mode: 'embedded',
      }),
      'att_1',
    ]);
    expect(post.mock.calls[1]).toEqual([
      '/payments',
      expect.objectContaining({ provider: 'ORANGE_CMR', phone: '237693456789', country: 'CMR' }),
      'att_1',
    ]);
  });

  /**
   * A card page: unpaid, with a refused card, expired, then paid.
   * Objective: a refused card leaves the page open; only expiry fails it, only success pays it.
   */
  it('reads the state of a card page', async () => {
    for (const [body, outcome] of [
      [session('created'), 'ignored'],
      [session('pending_payment', 'failed'), 'ignored'],
      [session('expired'), 'failed'],
      [session('expired', 'processing'), 'ignored'],
      [session('completed', 'succeeded'), 'succeeded'],
    ] as const) {
      get.mockResolvedValue(body);

      await expect(gateway.retrieve('cs_1')).resolves.toMatchObject({
        outcome,
        amount: '567090',
        currency: 'XAF',
      });
    }
  });

  /**
   * Mercy Pay answers something unreadable.
   * Objective: never mistaken for "unknown payment".
   */
  it('does not call an unreadable answer unknown', async () => {
    get.mockResolvedValue({ data: { id: 'pay_1', status: 'brand_new' } });

    await expect(gateway.retrieve('pay_1')).rejects.toThrow(BadGatewayException);
  });

  /**
   * Webhooks with no signature, another secret, an old date, or a body changed after signing.
   * Objective: all refused without asking Mercy Pay anything.
   */
  it('believes no forged or replayed webhook', async () => {
    const body = Buffer.from(notice);

    for (const signature of [
      undefined,
      'v1=abc',
      sign(notice, 'whsec_guess'),
      sign(notice, 'whsec_test', now() - 3600),
      sign(`${notice} `),
    ]) {
      await expect(gateway.readWebhook(body, signature)).resolves.toBeNull();
    }
    ENV.MERCYPAY_WEBHOOK_SECRET = '';
    await expect(gateway.readWebhook(body, sign(notice, ''))).resolves.toBeNull();
    expect(get).not.toHaveBeenCalled();
  });

  /**
   * A signed webhook about a card payment, and one about a payout.
   * Objective: the first asks for the page's state; the second is acknowledged and touches nothing.
   */
  it('asks for the state behind a signed webhook', async () => {
    get.mockResolvedValue(session('completed', 'succeeded'));
    const payout = JSON.stringify({ id: 'evt_2', type: 'payout.paid', data: { id: 'po_1' } });

    const paid = await gateway.readWebhook(Buffer.from(notice), sign(notice));
    const other = await gateway.readWebhook(Buffer.from(payout), sign(payout));

    expect(get).toHaveBeenCalledTimes(1);
    expect(get).toHaveBeenCalledWith('/checkout_sessions/cs_1');
    expect(paid?.references).toEqual(['cs_1', 'pay_1', 'att_1']);
    expect(other).toMatchObject({ outcome: 'ignored', references: [] });
  });

  /**
   * A test number configured, with a sandbox key and then a live one.
   * Objective: it replaces the payer's number in the sandbox only, for its operator only.
   */
  it('charges the test number with a sandbox key only', async () => {
    ENV.MERCYPAY_SANDBOX_MTN_PHONE = '+237653456789';
    post.mockResolvedValue({ data: { id: 'pay_1' } });
    const charged = { ...payment, providerReference: 'att_1' };
    const phone = '+237677123456';

    await gateway.charge(charged, { operator: 'MTN', phone });
    await gateway.charge(charged, { operator: 'ORANGE', phone });
    ENV.MERCYPAY_SECRET_KEY = 'mp_live_test';
    await gateway.charge(charged, { operator: 'MTN', phone });

    expect(post.mock.calls.map((call) => (call[1] as { phone: string }).phone)).toEqual([
      '237653456789',
      '237677123456',
      '237677123456',
    ]);
  });

  /**
   * Leaving a card form, then a phone payment.
   * Objective: only a card page is expired, and a refusal to expire it is left to the state asked next.
   */
  it('expires a card page only, and does not fail when Mercy Pay refuses', async () => {
    post.mockRejectedValueOnce(new BadGatewayException());
    post.mockRejectedValueOnce(new UnprocessableEntityException());

    await expect(gateway.close('cs_1')).resolves.toBe(true);
    await expect(gateway.close('cs_1')).resolves.toBe(true);
    await expect(gateway.close('pay_1')).resolves.toBe(false);
    expect(post).toHaveBeenCalledTimes(2);
    expect(post.mock.calls[0]?.[0]).toBe('/checkout_sessions/cs_1/expire');
  });
});
