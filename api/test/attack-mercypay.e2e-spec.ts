/**
 * A forger of Mercy Pay webhooks. Objective: without the endpoint's secret nothing moves, and with it one payment buys
 * one ticket.
 */
import type { NestExpressApplication } from '@nestjs/platform-express';
import { createHmac } from 'node:crypto';
import axios from 'axios';
import { ENV } from '@/config/env';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import type { LoggerService } from '@/infrastructure/logger/logger';
import { MercyPayClient } from '@/modules/payments/infrastructure/mercypay/mercypay.client';
import { MercyPayGateway } from '@/modules/payments/infrastructure/mercypay/mercypay.gateway';
import { aBooking, idOf } from './a-booking';
import { atOnce, client, eventually, signUp, startApp } from './app-under-test';
import { gateway, supplier } from './outside-world';

const SECRET = 'whsec_e2e';

describe('Attacking Mercy Pay webhooks', () => {
  let app: NestExpressApplication;
  const records = jest.spyOn(axios, 'get');

  beforeAll(async () => {
    ENV.MERCYPAY_SECRET_KEY = 'mp_sandbox_e2e';
    ENV.MERCYPAY_WEBHOOK_SECRET = SECRET;
    const mercy = new MercyPayGateway(
      new MercyPayClient({ warn: jest.fn() } as unknown as LoggerService),
    );
    // The application's gateway is a fake; how a webhook is read is Mercy Pay's real code.
    gateway.readWebhook.mockImplementation((raw, signature) => mercy.readWebhook(raw, signature));
    app = await startApp();
  }, 60_000);

  afterAll(async () => {
    await app.close();
  });

  /**
   * Forged signatures, then the genuine one delivered ten times at once.
   * Objective: nothing for the forger; one ticket for the payer.
   */
  it('buys once, and only for a genuine webhook', async () => {
    const account = await signUp(app, 'mercy-payer');
    const http = client(app, account.token);
    const id = idOf(await http.post('/bookings', aBooking(account.email)).expect(201));
    await client(app, account.token)
      .post(`/bookings/${id}/pay`, { method: 'CARD', acceptTerms: true })
      .expect(200);
    const db = app.get(PrismaService);
    const attempt = await db.paymentAttempt.findFirstOrThrow({
      where: { payment: { bookingId: id } },
    });
    records.mockResolvedValue({
      data: {
        data: {
          id: `cs_${id}`,
          status: 'completed',
          amount: 72156,
          currency: 'XAF',
          payment: { id: `pay_${id}`, status: 'succeeded' },
          metadata: { reference: attempt.attemptReference },
        },
      },
    });
    const body = {
      id: 'evt_e2e',
      type: 'payment.succeeded',
      data: { id: `pay_${id}`, checkout_session: `cs_${id}` },
    };
    const notify = (secret: string) => {
      const time = Math.floor(Date.now() / 1000);
      const v1 = createHmac('sha256', secret)
        .update(`${time}.${JSON.stringify(body)}`)
        .digest('hex');
      return client(app)
        .post('/webhooks/mercy-pay', body)
        .set('MercyPay-Signature', `t=${time},v1=${v1}`);
    };

    await notify('whsec_guess').expect(401);
    expect(records).not.toHaveBeenCalled();
    const answers = await atOnce(app, () => notify(SECRET));
    await eventually(
      async () => (await db.booking.findUniqueOrThrow({ where: { id } })).status === 'CONFIRMED',
    );

    expect(answers.filter((a) => a.status >= 500)).toEqual([]);
    expect(supplier.createOrder).toHaveBeenCalledTimes(1);
  });
});
