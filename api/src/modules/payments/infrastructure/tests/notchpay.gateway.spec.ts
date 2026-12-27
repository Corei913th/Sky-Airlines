import { createHmac } from 'node:crypto';
import {
  BadGatewayException,
  ServiceUnavailableException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { PaymentMethod } from '@sky-airlines/contracts';
import axios, { AxiosError } from 'axios';
import { ENV } from '@/config/env';
import type { LoggerService } from '@/infrastructure/logger/logger';
import { NotchPayGateway } from '../notchpay/notchpay.gateway';

const payment = {
  reference: 'att_1',
  bookingId: 'bk_1',
  amount: { amount: '72156', currency: 'XAF' },
  email: 'ada@example.com',
  method: PaymentMethod.CARD,
};

describe('NotchPayGateway', () => {
  const logger = { warn: jest.fn(), error: jest.fn() };
  const gateway = new NotchPayGateway(logger as unknown as LoggerService);
  const post = jest.spyOn(axios, 'post');
  const get = jest.spyOn(axios, 'get');

  beforeEach(() => {
    jest.clearAllMocks();
    ENV.NOTCHPAY_PUBLIC_KEY = 'pk_test.key';
    ENV.NOTCHPAY_WEBHOOK_HASH = 'hsk_test.hash';
    ENV.NOTCHPAY_SANDBOX_MTN_PHONE = '';
    ENV.NOTCHPAY_SANDBOX_ORANGE_PHONE = '';
    ENV.NOTCHPAY_BASE_URL = 'https://api.notchpay.test';
  });

  describe('initialize', () => {
    it('asks for a payment in the currency with our reference, and gives the hosted page back', async () => {
      post.mockResolvedValue({
        data: {
          authorization_url: 'https://pay.notchpay.co/pay_1',
          transaction: { reference: 'trx.abc' },
        },
      });

      await expect(gateway.initialize(payment)).resolves.toEqual({
        providerReference: 'trx.abc',
        authorizationUrl: 'https://pay.notchpay.co/pay_1',
      });

      const [url, body, config] = post.mock.calls[0];
      expect(url).toBe('https://api.notchpay.test/payments');
      expect(body).toMatchObject({
        amount: 72156,
        currency: 'XAF',
        reference: 'att_1',
        email: 'ada@example.com',
      });
      expect((body as { callback: string }).callback).toMatch(/\/payment\/return\/bk_1$/);
      expect(config?.headers).toMatchObject({ Authorization: 'pk_test.key' });
      expect(config?.timeout).toBeGreaterThan(0);
    });

    it('falls back on our reference when the answer carries none', async () => {
      post.mockResolvedValue({ data: { authorization_url: 'https://pay.notchpay.co/pay_1' } });

      await expect(gateway.initialize(payment)).resolves.toMatchObject({
        providerReference: 'att_1',
      });
    });

    it('is unavailable, and calls nobody, when no key is configured', async () => {
      ENV.NOTCHPAY_PUBLIC_KEY = '';

      await expect(gateway.initialize(payment)).rejects.toThrow(ServiceUnavailableException);
      expect(post).not.toHaveBeenCalled();
    });

    it.each([
      ['a network error', () => Promise.reject(new Error('socket hang up'))],
      ['an answer without a payment page', () => Promise.resolve({ data: { transaction: {} } })],
    ])('is one 502 on %s, and the log keeps the cause', async (_name, answer) => {
      post.mockImplementation(answer);

      await expect(gateway.initialize(payment)).rejects.toThrow(BadGatewayException);
      expect(logger.error).toHaveBeenCalledTimes(1);
    });
  });

  describe('charge', () => {
    it('charges the phone through the operator channel, naming the payment by the provider reference', async () => {
      post.mockResolvedValue({ data: { status: 'Accepted', action: 'confirm' } });

      await expect(
        gateway.charge(
          { ...payment, providerReference: 'trx.test_abc' },
          { operator: 'MTN', phone: '+237670000000' },
        ),
      ).resolves.toBe('trx.test_abc');

      const [url, body, config] = post.mock.calls[0];
      expect(url).toBe('https://api.notchpay.test/payments/trx.test_abc');
      expect(body).toEqual({ channel: 'cm.mtn', data: { phone: '+237670000000' } });
      expect(config?.headers).toMatchObject({ Authorization: 'pk_test.key' });
    });

    it('uses the Orange channel for an Orange number', async () => {
      post.mockResolvedValue({ data: {} });

      await gateway.charge(
        { ...payment, providerReference: 'trx.test_abc' },
        { operator: 'ORANGE', phone: '+237699123456' },
      );

      expect(post.mock.calls[0][1]).toMatchObject({ channel: 'cm.orange' });
    });

    it('sends the matching operator sandbox phone when running with a pk_test key', async () => {
      post.mockResolvedValue({ data: {} });
      ENV.NOTCHPAY_SANDBOX_MTN_PHONE = '+237670000000';
      ENV.NOTCHPAY_SANDBOX_ORANGE_PHONE = '+237690000000';

      await gateway.charge(
        { ...payment, providerReference: 'trx.test_abc' },
        { operator: 'MTN', phone: '+237677123456' },
      );
      await gateway.charge(
        { ...payment, providerReference: 'trx.test_def' },
        { operator: 'ORANGE', phone: '+237699123456' },
      );

      expect(post.mock.calls[0][1]).toEqual({
        channel: 'cm.mtn',
        data: { phone: '+237670000000' },
      });
      expect(post.mock.calls[1][1]).toEqual({
        channel: 'cm.orange',
        data: { phone: '+237690000000' },
      });
    });

    it('falls back to payer phone on Orange when only MTN sandbox phone is configured', async () => {
      post.mockResolvedValue({ data: {} });
      ENV.NOTCHPAY_SANDBOX_MTN_PHONE = '+237670000000';

      await gateway.charge(
        { ...payment, providerReference: 'trx.test_def' },
        { operator: 'ORANGE', phone: '+237699123456' },
      );

      expect(post.mock.calls[0][1]).toEqual({
        channel: 'cm.orange',
        data: { phone: '+237699123456' },
      });
    });

    it('ignores sandbox phones when the public key is a live key', async () => {
      post.mockResolvedValue({ data: {} });
      ENV.NOTCHPAY_PUBLIC_KEY = 'pk_live.key';
      ENV.NOTCHPAY_SANDBOX_MTN_PHONE = '+237670000000';
      ENV.NOTCHPAY_SANDBOX_ORANGE_PHONE = '+237690000000';

      await gateway.charge(
        { ...payment, providerReference: 'trx.live_abc' },
        { operator: 'MTN', phone: '+237677123456' },
      );

      expect(post.mock.calls[0][1]).toEqual({
        channel: 'cm.mtn',
        data: { phone: '+237677123456' },
      });
    });

    it('is unavailable, calling nobody, without a key', async () => {
      ENV.NOTCHPAY_PUBLIC_KEY = '';

      await expect(
        gateway.charge(
          { ...payment, providerReference: 'trx.test_abc' },
          { operator: 'MTN', phone: '+237670000000' },
        ),
      ).rejects.toThrow(ServiceUnavailableException);
      expect(post).not.toHaveBeenCalled();
    });
  });

  describe('refusals', () => {
    const refusal = (status: number) =>
      Object.assign(new AxiosError('Request failed'), {
        response: {
          status,
          data: { message: 'Invalid test phone number. Please use one of the following formats' },
        },
      });

    it.each([400, 422])(
      'is a 422 when NotchPay rejects the request as invalid (%s), and the log keeps its reason',
      async (status) => {
        post.mockRejectedValue(refusal(status));

        await expect(
          gateway.charge(
            { ...payment, providerReference: 'trx.test_abc' },
            { operator: 'MTN', phone: '+237677123456' },
          ),
        ).rejects.toThrow(UnprocessableEntityException);
        expect(logger.warn).toHaveBeenCalledWith(
          expect.any(String),
          expect.objectContaining({
            status,
            reason: expect.stringContaining('Invalid test phone'),
          }),
        );
        expect(logger.error).not.toHaveBeenCalled();
      },
    );

    it.each([401, 429, 500, 503])('is a 502 when NotchPay answers %s', async (status) => {
      post.mockRejectedValue(refusal(status));

      await expect(gateway.initialize(payment)).rejects.toThrow(BadGatewayException);
      expect(logger.error).toHaveBeenCalledTimes(1);
    });
  });

  describe('retrieve', () => {
    // The shape of a real sandbox payment: `reference` is NotchPay's, ours is `merchant_reference` and `trxref`.
    const transaction = (status: string) => ({
      transaction: {
        reference: 'trx.test_abc',
        merchant_reference: 'attempt-uuid',
        trxref: 'attempt-uuid',
        status,
        amount: 151086,
        currency: 'XAF',
        created_at: '2030-05-01T10:00:00Z',
      },
    });

    it('reads a completed payment as the event a webhook would have been', async () => {
      get.mockResolvedValue({ data: transaction('complete') });

      await expect(gateway.retrieve('trx.test_abc')).resolves.toMatchObject({
        id: 'poll:trx.test_abc:complete',
        type: 'payment.complete',
        outcome: 'succeeded',
        references: ['attempt-uuid', 'trx.test_abc'],
        amount: '151086',
        currency: 'XAF',
      });

      const [url, config] = get.mock.calls[0];
      expect(url).toBe('https://api.notchpay.test/payments/trx.test_abc');
      expect(config?.headers).toMatchObject({ Authorization: 'pk_test.key' });
    });

    it.each([
      ['failed', 'failed'],
      ['expired', 'failed'],
      ['canceled', 'failed'],
      ['pending', 'ignored'],
      ['processing', 'ignored'],
    ])('reads a %s payment as %s', async (status, outcome) => {
      get.mockResolvedValue({ data: transaction(status) });

      await expect(gateway.retrieve('trx.test_abc')).resolves.toMatchObject({ outcome });
    });

    it('gives an id that changes only with the state of the payment', async () => {
      get.mockResolvedValue({ data: transaction('pending') });
      const first = await gateway.retrieve('trx.test_abc');
      const second = await gateway.retrieve('trx.test_abc');
      get.mockResolvedValue({ data: transaction('complete') });
      const third = await gateway.retrieve('trx.test_abc');

      expect(second?.id).toBe(first?.id);
      expect(third?.id).not.toBe(first?.id);
    });

    it('gives null for a payment the provider does not know', async () => {
      get.mockRejectedValue(
        new AxiosError('nope', 'ERR_BAD_REQUEST', undefined, undefined, {
          status: 404,
        } as never),
      );

      await expect(gateway.retrieve('trx.gone')).resolves.toBeNull();
      expect(logger.error).not.toHaveBeenCalled();
    });

    /**
     * An answer without a status, which is not a "not found".
     * Objective: it is never read as an unknown payment, which could free the booking for a second charge.
     */
    it('is a 502 for an answer that carries no status', async () => {
      get.mockResolvedValue({ data: { transaction: {} } });

      await expect(gateway.retrieve('trx.test_abc')).rejects.toThrow(BadGatewayException);
    });

    it('is one 502 when the provider fails, and unavailable, calling nobody, without a key', async () => {
      get.mockRejectedValue(new Error('socket hang up'));
      await expect(gateway.retrieve('trx.test_abc')).rejects.toThrow(BadGatewayException);

      ENV.NOTCHPAY_PUBLIC_KEY = '';
      get.mockClear();
      await expect(gateway.retrieve('trx.test_abc')).rejects.toThrow(ServiceUnavailableException);
      expect(get).not.toHaveBeenCalled();
    });
  });

  describe('readWebhook', () => {
    const body = Buffer.from(
      JSON.stringify({
        id: 'evt_1',
        type: 'payment.complete',
        data: { reference: 'att_1', amount: 72156, currency: 'XAF' },
      }),
    );
    const sign = (hash: string) => createHmac('sha256', hash).update(body).digest('hex');

    it('reads an event that was signed with the webhook hash', async () => {
      await expect(gateway.readWebhook(body, sign('hsk_test.hash'))).resolves.toMatchObject({
        id: 'evt_1',
        outcome: 'succeeded',
        references: ['att_1'],
      });
    });

    it('reads nothing from an event signed with another key', async () => {
      await expect(gateway.readWebhook(body, sign('forged'))).resolves.toBeNull();
    });

    it('reads nothing from a signed body that is not JSON', async () => {
      const text = Buffer.from('not json');

      await expect(
        gateway.readWebhook(text, createHmac('sha256', 'hsk_test.hash').update(text).digest('hex')),
      ).resolves.toBeNull();
    });
  });
});
