/**
 * A forger of payment notices, an impatient payer, and an airline that fails after the money came in.
 * Objective: only a signed notice moves money, and one payment never buys twice nor gets lost.
 */
import { UnprocessableEntityException } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { createHmac } from 'node:crypto';
import { ENV } from '@/config/env';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { PaymentReconciliationService } from '@/modules/payments/application/payment-reconciliation.service';
import { NotchPayGateway } from '@/modules/payments/infrastructure/notchpay/notchpay.gateway';
import { aBooking, idOf } from './a-booking';
import { atOnce, client, eventually, signUp, startApp } from './app-under-test';
import { gateway, supplier } from './outside-world';

const HASH = 'e2e-webhook-hash';
const PRICE = 72156;
const sign = (body: string, key = HASH) => createHmac('sha256', key).update(body).digest('hex');
const MOBILE = {
  method: 'MOBILE_MONEY',
  acceptTerms: true,
  operator: 'MTN',
  phone: '+237677123456',
};
const CARD = { method: 'CARD', acceptTerms: true };
const pause = () => new Promise((resolve) => setTimeout(resolve, 500));

describe('Attacking payment notices and what follows a payment', () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    ENV.NOTCHPAY_WEBHOOK_HASH = HASH;
    // The provider stays fake, but its signature check is the real one.
    const notchPay = new NotchPayGateway({ warn: jest.fn(), error: jest.fn() } as never);
    gateway.readWebhook.mockImplementation((raw, signature) =>
      notchPay.readWebhook(raw, signature),
    );
    app = await startApp();
  }, 60_000);

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => jest.clearAllMocks());

  /** A customer with one booking, and a payment under way when `method` is given. */
  async function payer(name: string, method?: object) {
    const account = await signUp(app, name);
    const http = () => client(app, account.token);
    const id = idOf(await http().post('/bookings', aBooking(account.email)).expect(201));
    if (method) await http().post(`/bookings/${id}/pay`, method).expect(200);
    const db = app.get(PrismaService);
    const attempt = () =>
      db.paymentAttempt.findFirstOrThrow({ where: { payment: { bookingId: id } } });
    const status = async () => (await db.booking.findUniqueOrThrow({ where: { id } })).status;
    return { ...account, id, http, attempt, status };
  }

  const notice = async (
    who: Awaited<ReturnType<typeof payer>>,
    type: string,
    data: object = {},
  ) => {
    const reference = (await who.attempt()).attemptReference;
    return JSON.stringify({
      id: `evt_${type}_${who.id}`,
      type,
      data: { merchant_reference: reference, amount: PRICE, currency: 'XAF', ...data },
    });
  };
  const deliver = (body: string, signature?: string) => {
    const request = client(app)
      .post('/webhooks/notchpay', body)
      .set('Content-Type', 'application/json');
    return signature === undefined ? request : request.set('x-notch-signature', signature);
  };
  const order = () =>
    supplier.createOrder.mockResolvedValueOnce({
      id: `ord_${Math.random()}`,
      reference: 'SETTLE',
      segments: [],
    });

  /**
   * Announces "payment complete" with no signature, a wrong key, or the signature of another body.
   * Objective: a forged notice is refused and no ticket is bought.
   */
  it('believes no unsigned or forged notice', async () => {
    const who = await payer('forger', CARD);
    const body = await notice(who, 'payment.complete');

    for (const signature of [undefined, '', 'junk', sign(body, 'guess'), sign(`${body} `)]) {
      await deliver(body, signature).expect(401);
    }

    await pause();
    expect(supplier.createOrder).not.toHaveBeenCalled();
    expect(await who.status()).toBe('PENDING');
  });

  /**
   * Sends signed notices for one franc less, for euros, and with an amount that is not a number.
   * Objective: a correctly signed notice still has to cover the price.
   */
  it('orders nothing on a signed notice that does not cover the price', async () => {
    const who = await payer('partial', CARD);
    const short = [{ amount: PRICE - 1 }, { currency: 'EUR' }, { amount: 'plenty' }];

    for (const [index, data] of short.entries()) {
      const body = (await notice(who, 'payment.complete', data)).replace('evt_', `evt_${index}_`);
      await deliver(body, sign(body)).expect(200);
    }

    await pause();
    expect(supplier.createOrder).not.toHaveBeenCalled();
    expect(await who.status()).toBe('PENDING');
  });

  /**
   * Delivers one signed notice ten times at once, then a "failed" one.
   * Objective: one ticket, and a settled payment cannot be undone by a late notice.
   */
  it('buys once for a notice delivered ten times, and stays paid', async () => {
    const who = await payer('redelivery', CARD);
    order();
    const body = await notice(who, 'payment.complete');

    const answers = await atOnce(app, () => deliver(body, sign(body)));
    await eventually(async () => (await who.status()) === 'CONFIRMED');
    const late = await notice(who, 'payment.failed');
    await deliver(late, sign(late)).expect(200);

    expect(answers.filter((a) => a.status >= 500)).toEqual([]);
    expect(supplier.createOrder).toHaveBeenCalledTimes(1);
    expect((await who.attempt()).status).toBe('SUCCEEDED');
  });

  /**
   * Sends signed rubbish: not JSON, a list, null, an object where the amount goes.
   * Objective: a strange body from the provider is refused cleanly, never a crash.
   */
  it('refuses signed rubbish without crashing', async () => {
    for (const body of ['{', '[]', 'null', '{"type":"payment.complete","data":{"amount":{}}}']) {
      const answer = await deliver(body, sign(body));
      expect([200, 400, 401]).toContain(answer.status);
    }
  });

  /**
   * Cancels a booking while the payer is confirming on their phone.
   * Objective: money about to arrive always finds its booking.
   */
  it('keeps a booking that is being paid', async () => {
    const who = await payer('cancel-race', MOBILE);

    await who.http().post(`/bookings/${who.id}/cancel`).expect(409);
    await who.http().post('/bookings', aBooking(who.email)).expect(201);

    expect(await who.status()).toBe('PENDING');
  });

  /**
   * Starts paying by phone, then asks for the card page.
   * Objective: a payer is never asked for the same money two ways at once.
   */
  it('refuses a second way of paying while one is under way', async () => {
    const who = await payer('two-ways', MOBILE);

    const card = await who.http().post(`/bookings/${who.id}/pay`, CARD).expect(409);
    await who.http().post(`/bookings/${who.id}/pay`, MOBILE).expect(200);

    expect(card.body).toMatchObject({ data: { code: 'OTHER_METHOD_UNDER_WAY' } });
    expect(gateway.charge).toHaveBeenCalledTimes(1);
  });

  /**
   * Pays with a foreign number, letters, an unknown operator, or without accepting the terms.
   * Objective: the provider is never called with a request we should have refused.
   */
  it('refuses a bad number and terms not accepted', async () => {
    const who = await payer('typo');
    const bad = [
      { ...MOBILE, phone: '+33612345678' },
      { ...MOBILE, phone: '+2376771234AB' },
      { ...MOBILE, operator: 'PAYPAL' },
      { ...CARD, acceptTerms: false },
      { ...CARD, acceptTerms: 'true' },
      { method: 'CARD' },
      { ...CARD, method: 'CASH' },
    ];

    for (const body of bad) await who.http().post(`/bookings/${who.id}/pay`, body).expect(400);

    expect(gateway.initialize).not.toHaveBeenCalled();
  });

  /**
   * The provider times out after the phone was asked, and the payer clicks again.
   * Objective: the phone is charged once: they may still confirm the first prompt.
   */
  it('does not charge twice after a lost answer', async () => {
    const who = await payer('timeout');
    gateway.charge.mockRejectedValueOnce(new Error('socket hang up'));

    await who.http().post(`/bookings/${who.id}/pay`, MOBILE).expect(500);
    await who.http().post(`/bookings/${who.id}/pay`, MOBILE).expect(200);

    expect(gateway.charge).toHaveBeenCalledTimes(1);
  });

  /**
   * The provider says it does not know two old payments: an unused card page, and a phone charge whose answer was lost.
   * Objective: the card page is given up; the phone charge never is, since its payer may have paid.
   */
  it('never gives up a phone charge the provider does not know', async () => {
    const card = await payer('forgotten-card', CARD);
    const phone = await payer('forgotten-phone', MOBILE);
    const db = app.get(PrismaService);
    for (const who of [card, phone]) {
      const { id } = await who.attempt();
      await db.paymentAttempt.update({
        where: { id },
        data: { createdAt: new Date('2000-01-01') },
      });
    }
    const usual = gateway.retrieve.getMockImplementation();
    gateway.retrieve.mockResolvedValue(null);

    await app.get(PaymentReconciliationService).reconcile();
    if (usual) gateway.retrieve.mockImplementation(usual);

    expect((await card.attempt()).status).toBe('FAILED');
    expect((await phone.attempt()).status).not.toBe('FAILED');
  });

  /**
   * The airline refuses the order once the money is in.
   * Objective: the booking says it failed, and cannot be paid again.
   */
  it('marks a paid booking the airline refused', async () => {
    const who = await payer('refused', CARD);
    supplier.createOrder.mockRejectedValueOnce(new UnprocessableEntityException('sold out'));

    await who.http().post(`/bookings/${who.id}/pay/verify`).expect(200);
    await eventually(async () => (await who.status()) === 'FAILED');

    await who.http().post(`/bookings/${who.id}/pay`, CARD).expect(409);
  });

  /**
   * The airline's answer is lost once the money is in, and the payer verifies again.
   * Objective: the order may exist, so it is never placed a second time.
   */
  it('never orders again after a lost order answer', async () => {
    const who = await payer('lost', CARD);
    supplier.createOrder.mockRejectedValueOnce(new Error('timeout'));

    await who.http().post(`/bookings/${who.id}/pay/verify`).expect(200);
    await eventually(async () => (await who.status()) === 'CONFIRMING');
    await who.http().post(`/bookings/${who.id}/pay/verify`).expect(200);
    await pause();

    expect(supplier.createOrder).toHaveBeenCalledTimes(1);
    expect(await who.status()).toBe('CONFIRMING');
  });
});
