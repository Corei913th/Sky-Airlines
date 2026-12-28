/**
 * The journey of an honest traveller, from sign-up to a confirmed booking with a seat and bags.
 * Objective: the pieces work together through the public routes, on a real database.
 */
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { Booking } from '@sky-airlines/contracts';
import { aBooking, idOf } from './a-booking';
import { client, eventually, signUp, startApp } from './app-under-test';
import { BAG_ID, mailbox, OFFER_ID, SEAT_ID, supplier } from './outside-world';

describe('A traveller books a flight with a seat and bags, and pays', () => {
  let app: NestExpressApplication;
  let email = '';
  let token = '';
  let bookingId = '';

  beforeAll(async () => {
    app = await startApp();
  }, 60_000);

  afterAll(async () => {
    await app.close();
  });

  /**
   * Registers, follows the mailed link, chooses a password and signs in.
   * Objective: a new person gets a working session with nothing but their mailbox.
   */
  it('creates an account and chooses a password from the mailed link', async () => {
    ({ email, token } = await signUp(app, 'journey'));
  });

  /**
   * Reads the offer and its cabin.
   * Objective: every price shown is the customer's (converted, fee included), never the airline's.
   */
  it('sees the offer and its seats at the price the customer pays', async () => {
    const offer = await client(app, token).get(`/flights/offers/${OFFER_ID}`).expect(200);
    const maps = await client(app, token).get(`/flights/offers/${OFFER_ID}/seats`).expect(200);

    expect(offer.body).toMatchObject({ data: { total: { amount: '72156', currency: 'XAF' } } });
    expect(JSON.stringify(maps.body)).toContain('"total":{"currency":"XAF","amount":"14431"}');
  });

  /**
   * Books, then books again with a seat.
   * Objective: what was sent last is what will be paid; only one booking stays active.
   */
  it('books without extras, changes their mind, and only the booking with them stays', async () => {
    const http = client(app, token);
    const first = idOf(await http.post('/bookings', aBooking(email)).expect(201));
    const second = await client(app, token)
      .post(
        '/bookings',
        aBooking(email, {
          expectedTotal: { amount: '129881', currency: 'XAF' },
          seats: [{ passenger: 0, serviceId: SEAT_ID }],
          baggage: [{ passenger: 0, serviceId: BAG_ID, quantity: 2 }],
        }),
      )
      .expect(201);
    bookingId = idOf(second);

    const replaced = await client(app, token).get(`/bookings/${first}`).expect(200);
    expect(replaced.body).toMatchObject({ data: { status: 'CANCELLED' } });
  });

  /**
   * Pays and waits for the confirmation.
   * Objective: the airline is ordered with the seat for the exact supplier total, and the traveller is told
   * which seat is theirs, on the booking and by mail.
   */
  it('pays, and the flight is ordered with the seat and confirmed', async () => {
    await client(app, token)
      .post(`/bookings/${bookingId}/pay`, { method: 'CARD', acceptTerms: true })
      .expect(200);
    await client(app, token).post(`/bookings/${bookingId}/pay/verify`).expect(200);

    const confirmed = await eventually(async () => {
      const { body } = await client(app, token).get(`/bookings/${bookingId}`);
      const { data } = body as { data: Booking };
      return data.status === 'CONFIRMED' ? data : null;
    });

    expect(confirmed.reference).toBe('JRNY01');
    expect(supplier.createOrder).toHaveBeenCalledWith(
      expect.objectContaining({
        services: [
          { id: SEAT_ID, quantity: 1 },
          { id: BAG_ID, quantity: 2 },
        ],
        total: { amount: '180.00', currency: 'EUR' },
      }),
    );
    const mail = await eventually(() => mailbox.filter((m) => m.to === email)[1]);

    expect(confirmed.slices[0].segments[0].seats).toEqual([
      { traveller: 'Ada Lovelace', designator: '12A' },
    ]);
    expect(mail.text).toContain('Siège 12A (Ada Lovelace)');
    expect(confirmed.slices[0].segments[0].bags).toEqual([
      { traveller: 'Ada Lovelace', type: 'checked', quantity: 2, maxWeightKg: 23 },
    ]);
    expect(mail.text).toContain('Bagage en soute 23 kg × 2 (Ada Lovelace)');
  });
});
