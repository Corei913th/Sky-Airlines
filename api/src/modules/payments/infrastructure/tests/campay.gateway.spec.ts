import { BadGatewayException, UnprocessableEntityException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PaymentMethod } from '@sky-airlines/contracts';
import axios, { AxiosError, type AxiosResponse } from 'axios';
import { ENV } from '@/config/env';
import type { LoggerService } from '@/infrastructure/logger/logger';
import { CamPayClient } from '../campay/campay.client';
import { CamPayGateway } from '../campay/campay.gateway';

const KEY = 'campay-webhook-key';
const payment = {
  reference: 'att_1',
  bookingId: 'bk_1',
  amount: { amount: '72156', currency: 'XAF' },
  email: 'ada@example.com',
  method: PaymentMethod.CARD,
};
const phone = { operator: 'MTN' as const, phone: '+237677123456' };
const transaction = {
  reference: 'cp_1',
  external_reference: 'att_1',
  status: 'SUCCESSFUL',
  amount: 72156,
  currency: 'XAF',
};
const refusal = (status: number, data: object = {}) =>
  new AxiosError('refused', 'ERR', undefined, null, { status, data } as AxiosResponse);

describe('CamPayGateway', () => {
  const logger = { warn: jest.fn() } as unknown as LoggerService;
  const gateway = new CamPayGateway(new CamPayClient(logger));
  const post = jest.spyOn(axios, 'post');
  const get = jest.spyOn(axios, 'get');
  const signed = (key = KEY) => new JwtService().sign({ any: 'claim' }, { secret: key });
  const callback = (fields: object) => Buffer.from(JSON.stringify(fields));

  beforeEach(() => {
    jest.resetAllMocks();
    ENV.CAMPAY_TOKEN = 'permanent-token';
    ENV.CAMPAY_SANDBOX_MTN_PHONE = '';
    ENV.CAMPAY_SANDBOX_ORANGE_PHONE = '';
    ENV.CAMPAY_WEBHOOK_KEY = KEY;
    ENV.CAMPAY_BASE_URL = 'https://demo.campay.test';
    ENV.FRONTEND_URL = 'https://shop.example.com';
  });

  /**
   * A card payment.
   * Objective: CamPay's page is asked for cards only, under our reference, with the token.
   */
  it('opens a card page under our reference', async () => {
    post.mockResolvedValue({ data: { link: 'https://demo.campay.net/pay/x', reference: 'cp_1' } });

    await expect(gateway.initialize(payment)).resolves.toEqual({
      providerReference: 'cp_1',
      authorizationUrl: 'https://demo.campay.net/pay/x',
    });
    expect(post).toHaveBeenCalledWith(
      'https://demo.campay.test/api/get_payment_link/',
      expect.objectContaining({
        amount: '72156',
        external_reference: 'att_1',
        payment_options: 'CARD',
      }),
      expect.objectContaining({ headers: { Authorization: 'Token permanent-token' } }),
    );
  });

  /**
   * A mobile money payment.
   * Objective: the phone is asked once, without the "+", and CamPay's reference replaces ours.
   */
  it('charges a phone in one call', async () => {
    post.mockResolvedValue({ data: { reference: 'cp_2' } });
    const mobile = { ...payment, method: PaymentMethod.MOBILE_MONEY };

    const started = await gateway.initialize(mobile);
    await expect(
      gateway.charge({ ...mobile, providerReference: started.providerReference }, phone),
    ).resolves.toBe('cp_2');

    expect(post).toHaveBeenCalledTimes(1);
    expect(post.mock.calls[0]?.[1]).toMatchObject({ from: '237677123456' });
  });

  /**
   * CamPay refuses a charge for the number, or for something else.
   * Objective: the payer is not told their number is wrong when the amount is.
   */
  it.each([
    ['ER101', 'phone'],
    ['ER201', 'amount'],
  ])('reads refusal %s as about the %s', async (code, field) => {
    post.mockRejectedValue(refusal(400, { error_code: code }));

    const error = await gateway
      .charge({ ...payment, providerReference: 'att_1' }, phone)
      .catch((e: unknown) => e);

    expect(error).toBeInstanceOf(UnprocessableEntityException);
    expect((error as UnprocessableEntityException).getResponse()).toMatchObject({
      data: { fields: [field] },
    });
  });

  /**
   * CamPay is down, or rejects our token.
   * Objective: an unknown outcome is never read as a refusal.
   */
  it.each([401, 500])('is a 502 on a %s', async (status) => {
    post.mockRejectedValue(refusal(status));

    await expect(gateway.initialize(payment)).rejects.toThrow(BadGatewayException);
  });

  /**
   * A callback that claims more than CamPay's records.
   * Objective: only CamPay's own answer counts.
   */
  it('asks CamPay instead of believing a callback', async () => {
    get.mockResolvedValue({ data: { ...transaction, status: 'PENDING' } });

    const event = await gateway.readWebhook(
      callback({ reference: 'cp_1', status: 'SUCCESSFUL', signature: signed() }),
    );

    expect(event).toMatchObject({
      type: 'payment.pending',
      outcome: 'ignored',
      references: ['cp_1', 'att_1'],
    });
    expect(get.mock.calls[0]?.[0]).toBe('https://demo.campay.test/api/transaction/cp_1/');
  });

  /**
   * Callbacks with a wrong key, no token, or no configured key.
   * Objective: a stranger cannot even make us call CamPay.
   */
  it('refuses a callback it cannot verify', async () => {
    const bad = [
      callback({ reference: 'cp_1', signature: signed('guess') }),
      callback({ reference: 'cp_1' }),
      Buffer.from('{'),
    ];
    for (const body of bad) await expect(gateway.readWebhook(body)).resolves.toBeNull();
    ENV.CAMPAY_WEBHOOK_KEY = '';
    await expect(
      gateway.readWebhook(callback({ reference: 'cp_1', signature: signed() })),
    ).resolves.toBeNull();

    expect(get).not.toHaveBeenCalled();
  });

  /**
   * CamPay answers something unreadable.
   * Objective: it is never mistaken for "unknown payment", which would free the booking for a second charge.
   */
  it('does not call an unreadable answer unknown', async () => {
    get.mockResolvedValue({ data: '<html>maintenance</html>' });

    await expect(gateway.retrieve('cp_1')).rejects.toThrow(BadGatewayException);
  });

  /**
   * A payment CamPay has never heard of (a card page nobody used).
   * Objective: nothing is settled from a 404.
   */
  it('knows nothing of an unknown payment', async () => {
    get.mockRejectedValue(refusal(404));

    await expect(gateway.retrieve('cp_9')).resolves.toBeNull();
  });

  /**
   * The demo, which refuses more than 100 XAF and records 0.00.
   * Objective: a token amount goes out, and the price comes back from the description, only there.
   */
  it('sends a token amount to the demo and reads the price back', async () => {
    ENV.CAMPAY_BASE_URL = 'https://demo.campay.net';
    post.mockResolvedValue({ data: { reference: 'cp_3' } });

    await gateway.charge({ ...payment, providerReference: 'att_1' }, phone);
    const sent = post.mock.calls[0]?.[1] as { amount: string; description: string };
    get.mockResolvedValue({
      data: { ...transaction, amount: '0.00', description: sent.description },
    });

    expect(sent.amount).toBe('100');
    await expect(gateway.retrieve('cp_3')).resolves.toMatchObject({ amount: '72156' });
    ENV.CAMPAY_BASE_URL = 'https://www.campay.net';
    await expect(gateway.retrieve('cp_3')).resolves.toMatchObject({ amount: '0.00' });
  });

  /**
   * A shop running on localhost.
   * Objective: CamPay's firewall is not given an address it blocks.
   */
  it('sends no return address on localhost', async () => {
    ENV.FRONTEND_URL = 'http://localhost:3000';
    post.mockResolvedValue({ data: { link: 'https://demo.campay.net/pay/x', reference: 'cp_1' } });

    await gateway.initialize(payment);

    expect(post.mock.calls[0]?.[1]).not.toHaveProperty('redirect_url');
  });

  /**
   * A test number configured, in the demo and then on the live server.
   * Objective: it replaces the payer's number in the demo only, for its operator only.
   */
  it('charges the test number in the demo only', async () => {
    ENV.CAMPAY_SANDBOX_MTN_PHONE = '+237677777777';
    post.mockResolvedValue({ data: { reference: 'cp_4' } });
    const charged = { ...payment, providerReference: 'att_1' };

    ENV.CAMPAY_BASE_URL = 'https://demo.campay.net';
    await gateway.charge(charged, phone);
    await gateway.charge(charged, { ...phone, operator: 'ORANGE' });
    ENV.CAMPAY_BASE_URL = 'https://www.campay.net';
    await gateway.charge(charged, phone);

    expect(post.mock.calls.map((call) => (call[1] as { from: string }).from)).toEqual([
      '237677777777',
      '237677123456',
      '237677123456',
    ]);
  });
});
