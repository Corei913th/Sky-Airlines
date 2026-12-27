/**
 * A forger of CamPay callbacks. The token of a callback does not cover its fields, so anyone who got one could write anything
 * around it. Objective: only what CamPay itself answers moves a booking.
 */
import type { NestExpressApplication } from '@nestjs/platform-express';
import { JwtService } from '@nestjs/jwt';
import axios from 'axios';
import { ENV } from '@/config/env';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import type { LoggerService } from '@/infrastructure/logger/logger';
import { CamPayClient } from '@/modules/payments/infrastructure/campay/campay.client';
import { CamPayGateway } from '@/modules/payments/infrastructure/campay/campay.gateway';
import { aBooking, idOf } from './a-booking';
import { atOnce, client, eventually, signUp, startApp } from './app-under-test';
import { gateway, supplier } from './outside-world';

const KEY = 'e2e-campay-key';
const PRICE = 72156;
const signed = (key = KEY) => new JwtService().sign({ iss: 'campay' }, { secret: key });
const pause = () => new Promise((resolve) => setTimeout(resolve, 500));

describe('Attacking CamPay callbacks', () => {
  let app: NestExpressApplication;
  const records = jest.spyOn(axios, 'get');

  beforeAll(async () => {
    ENV.CAMPAY_TOKEN = 'e2e-token';
    ENV.CAMPAY_WEBHOOK_KEY = KEY;
    const campay = new CamPayGateway(
      new CamPayClient({ warn: jest.fn() } as unknown as LoggerService),
    );
    // The application's gateway is a fake; how a callback is read is CamPay's real code.
    gateway.readWebhook.mockImplementation((raw) => campay.readWebhook(raw));
    app = await startApp();
  }, 60_000);

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => jest.clearAllMocks());

  /** A customer with a card payment under way, and what CamPay's records say about it. */
  async function payer(name: string) {
    const account = await signUp(app, name);
    const http = client(app, account.token);
    const id = idOf(await http.post('/bookings', aBooking(account.email)).expect(201));
    await client(app, account.token)
      .post(`/bookings/${id}/pay`, { method: 'CARD', acceptTerms: true })
      .expect(200);
    const db = app.get(PrismaService);
    const attempt = await db.paymentAttempt.findFirstOrThrow({
      where: { payment: { bookingId: id } },
    });
    const says = (status: string, amount = PRICE) =>
      records.mockResolvedValue({
        data: {
          reference: `cp_${id}`,
          external_reference: attempt.attemptReference,
          status,
          amount,
          currency: 'XAF',
        },
      });
    const status = async () => (await db.booking.findUniqueOrThrow({ where: { id } })).status;
    return { id, says, status };
  }

  const notify = (body: object) => client(app).post('/webhooks/campay', body);
  const claim = (id: string, signature: string) => ({
    reference: `cp_${id}`,
    status: 'SUCCESSFUL',
    amount: String(PRICE),
    signature,
  });

  /**
   * Callbacks with no token, a token from another key, or junk.
   * Objective: refused without even asking CamPay.
   */
  it('believes no unsigned or forged callback', async () => {
    const who = await payer('campay-forger');

    for (const signature of ['', 'junk', signed('guess')]) {
      await notify(claim(who.id, signature)).expect(401);
    }

    expect(records).not.toHaveBeenCalled();
    expect(await who.status()).toBe('PENDING');
  });

  /**
   * A genuine token wrapped around "SUCCESSFUL" while CamPay says pending, failed, or one franc short.
   * Objective: the callback's own claims buy nothing.
   */
  it('orders nothing CamPay has not been paid for', async () => {
    const who = await payer('campay-liar');

    for (const [status, amount] of [
      ['PENDING', PRICE],
      ['SUCCESSFUL', PRICE - 1],
      ['FAILED', PRICE],
    ] as const) {
      who.says(status, amount);
      await notify(claim(who.id, signed())).expect(200);
    }

    await pause();
    expect(supplier.createOrder).not.toHaveBeenCalled();
    expect(await who.status()).toBe('PENDING');
  });

  /**
   * One honest callback delivered ten times at once.
   * Objective: one ticket.
   */
  it('buys once for a callback delivered ten times', async () => {
    const who = await payer('campay-repeat');
    who.says('SUCCESSFUL');

    const answers = await atOnce(app, () => notify(claim(who.id, signed())));
    await eventually(async () => (await who.status()) === 'CONFIRMED');

    expect(answers.filter((a) => a.status >= 500)).toEqual([]);
    expect(supplier.createOrder).toHaveBeenCalledTimes(1);
  });
});
