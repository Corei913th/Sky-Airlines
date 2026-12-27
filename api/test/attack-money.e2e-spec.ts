/**
 * A cheat who wants to pay less, take seats that are not theirs, or make us buy twice.
 * Objective: the price is always ours, one payment buys at most one order, and no race breaks that.
 */
import type { NestExpressApplication } from '@nestjs/platform-express';
import { aBooking, idOf } from './a-booking';
import { client, eventually, signUp, startApp } from './app-under-test';
import { gateway, paid, SEAT_ID, supplier } from './outside-world';

const withSeats = (email: string, seats: object[]) =>
  aBooking(email, { expectedTotal: { amount: '86587', currency: 'XAF' }, seats });

describe('Attacking prices, seats and payments', () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    app = await startApp();
  }, 60_000);

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => jest.clearAllMocks());

  // A customer of their own for each attack, so one cannot hide behind another's leftovers.
  async function cheat(name: string) {
    const { email, token } = await signUp(app, name);
    return { email, http: () => client(app, token) };
  }

  async function book(who: Awaited<ReturnType<typeof cheat>>) {
    return idOf(await who.http().post('/bookings', aBooking(who.email)).expect(201));
  }

  const statusOf = async (who: Awaited<ReturnType<typeof cheat>>, id: string) => {
    const { body } = await who.http().get(`/bookings/${id}`);
    return (body as { data: { status: string } }).data.status;
  };

  /**
   * Announces a lower total, or another currency, than the real one.
   * Objective: the browser's price is only compared, never used.
   */
  it('refuses a price chosen by the customer', async () => {
    const who = await cheat('discount');
    for (const expectedTotal of [
      { amount: '1', currency: 'XAF' },
      { amount: '72156', currency: 'EUR' },
    ]) {
      await who.http().post('/bookings', aBooking(who.email, { expectedTotal })).expect(409);
    }
    await who
      .http()
      .post('/bookings', aBooking(who.email, { expectedTotal: { amount: '-1', currency: 'XAF' } }))
      .expect(400);
  });

  /**
   * Adds the fields of a paid booking to the request.
   * Objective: what the customer may not decide is ignored.
   */
  it('ignores a status, a total or an owner slipped into the request', async () => {
    const who = await cheat('massassign');
    const booking = await who
      .http()
      .post(
        '/bookings',
        aBooking(who.email, {
          status: 'CONFIRMED',
          total: { amount: '1', currency: 'XAF' },
          userId: 'someone-else',
          reference: 'FREE01',
        }),
      )
      .expect(201);

    expect(booking.body).toMatchObject({
      data: { status: 'PENDING', reference: null, total: { amount: '72156' } },
    });
  });

  /**
   * Asks for seats that do not exist, belong to nobody, are asked twice, or in absurd numbers.
   * Objective: no booking is made with a seat the airline did not offer to that traveller.
   */
  it('refuses forged seats', async () => {
    const who = await cheat('seats');
    const seat = { passenger: 0, serviceId: SEAT_ID };
    const forged = [
      [{ passenger: 0, serviceId: 'ase_forged' }],
      [{ passenger: 7, serviceId: SEAT_ID }],
      [seat, seat],
    ];
    for (const seats of forged) {
      await who.http().post('/bookings', withSeats(who.email, seats)).expect(409);
    }
    await who
      .http()
      .post('/bookings', withSeats(who.email, [{ passenger: -1, serviceId: SEAT_ID }]))
      .expect(400);
    await who
      .http()
      .post('/bookings', withSeats(who.email, Array<object>(500).fill(seat)))
      .expect(400);
  });

  /**
   * Fires ten booking requests at once.
   * Objective: no crash, and a single booking left waiting for payment.
   */
  it('keeps one pending booking under ten simultaneous requests', async () => {
    const who = await cheat('rush');

    const answers = await Promise.all(
      Array.from({ length: 10 }, () => who.http().post('/bookings', aBooking(who.email))),
    );

    expect(answers.map((a) => a.status)).toEqual(Array<number>(10).fill(201));
    const list = await who.http().get('/bookings').expect(200);
    const { data } = list.body as { data: Array<{ status: string }> };
    expect(data.filter((b) => b.status === 'PENDING')).toHaveLength(1);
  });

  /**
   * Fires ten payments of one booking at once.
   * Objective: the payer is asked for money once.
   */
  it('starts a single payment under ten simultaneous clicks', async () => {
    const who = await cheat('doublepay');
    const id = await book(who);

    const answers = await Promise.all(
      Array.from({ length: 10 }, () =>
        who.http().post(`/bookings/${id}/pay`, { method: 'CARD', acceptTerms: true }),
      ),
    );

    expect(answers.filter((a) => a.status >= 500)).toEqual([]);
    expect(gateway.initialize).toHaveBeenCalledTimes(1);
  });

  /**
   * Pays one franc less than the price.
   * Objective: nothing is bought from the airline.
   */
  it('orders nothing for an underpayment', async () => {
    const who = await cheat('short');
    const id = await book(who);
    await who.http().post(`/bookings/${id}/pay`, { method: 'CARD', acceptTerms: true }).expect(200);
    gateway.retrieve.mockImplementationOnce((ref) => Promise.resolve(paid(ref, '72155')));

    await who.http().post(`/bookings/${id}/pay/verify`).expect(200);
    await new Promise((resolve) => setTimeout(resolve, 500));

    expect(supplier.createOrder).not.toHaveBeenCalled();
    expect(await statusOf(who, id)).toBe('PENDING');
  });

  /**
   * Verifies one successful payment ten times at once, then tries to cancel and pay again.
   * Objective: one order only, and a confirmed booking can be neither cancelled nor paid twice.
   */
  it('buys one ticket for one payment, however often it is verified', async () => {
    const who = await cheat('replay');
    const id = await book(who);
    await who.http().post(`/bookings/${id}/pay`, { method: 'CARD', acceptTerms: true }).expect(200);

    const answers = await Promise.all(
      Array.from({ length: 10 }, () => who.http().post(`/bookings/${id}/pay/verify`)),
    );
    await eventually(async () => (await statusOf(who, id)) === 'CONFIRMED');

    expect(answers.filter((a) => a.status >= 500)).toEqual([]);
    expect(supplier.createOrder).toHaveBeenCalledTimes(1);
    await who.http().post(`/bookings/${id}/cancel`).expect(409);
    await who.http().post(`/bookings/${id}/pay`, { method: 'CARD', acceptTerms: true }).expect(409);
  });

  /**
   * Pays a booking that was cancelled.
   * Objective: no money is asked for a booking that will not be honoured.
   */
  it('takes no payment for a cancelled booking', async () => {
    const who = await cheat('zombie');
    const id = await book(who);
    await who.http().post(`/bookings/${id}/cancel`).expect(200);

    await who.http().post(`/bookings/${id}/pay`, { method: 'CARD', acceptTerms: true }).expect(409);
    expect(gateway.initialize).not.toHaveBeenCalled();
  });
});
