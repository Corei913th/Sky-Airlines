/**
 * Anyone on the internet, and a customer who fills the forms with whatever fits.
 * Objective: what we would never accept from a person never reaches the airline or the database.
 */
import type { NestExpressApplication } from '@nestjs/platform-express';
import { aBooking, idOf, traveller } from './a-booking';
import { client, signUp, startApp } from './app-under-test';
import { supplier } from './outside-world';

const trip = { origin: 'DLA', destination: 'CDG', departureDate: '2030-06-01' };

describe('Attacking the search and the forms', () => {
  let app: NestExpressApplication;
  let customer: Awaited<ReturnType<typeof signUp>>;
  const http = () => client(app, customer.token);

  beforeAll(async () => {
    app = await startApp();
    customer = await signUp(app, 'forms');
  }, 60_000);

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => jest.clearAllMocks());

  /**
   * Searches the past, the same city, crowds, lone infants and impossible dates.
   * Objective: an impossible trip costs no call to the airline.
   */
  it('asks the airline nothing about an impossible trip', async () => {
    const impossible = [
      { ...trip, departureDate: '2020-01-01' },
      { ...trip, departureDate: '2030-02-30' },
      { ...trip, returnDate: '2030-05-01' },
      { ...trip, destination: 'dla' },
      { ...trip, origin: "D'A" },
      { ...trip, adults: 0 },
      { ...trip, adults: 100 },
      { ...trip, adults: 1, childAges: [0, 1] },
      { ...trip, adults: 9, childAges: [5] },
      { ...trip, cabinClass: 'cargo' },
    ];

    for (const body of impossible) await client(app).post('/flights/search', body).expect(400);

    expect(supplier.search).not.toHaveBeenCalled();
  });

  /**
   * Puts paths and queries where an offer identifier or a city goes.
   * Objective: nobody steers our calls to the airline's other addresses.
   */
  it('passes no forged address on to the airline', async () => {
    for (const id of ['..%2F..%2Fair%2Forders', 'off_123456%3Fx=1', 'ord_123456', 'off_']) {
      await client(app).get(`/flights/offers/${id}`).expect(400);
      await client(app).get(`/flights/offers/${id}/seats`).expect(400);
    }
    for (const query of ['a', 'a'.repeat(500)]) {
      await client(app).get(`/flights/places?query=${query}`).expect(400);
    }

    expect(supplier.getOffer).not.toHaveBeenCalled();
    expect(supplier.suggestPlaces).not.toHaveBeenCalled();
  });

  /**
   * Hammers the public search from one address.
   * Objective: each search may cost us money, so one visitor gets a limit.
   */
  it('limits how often one visitor searches', async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 25; i += 1) {
      statuses.push((await client(app, '', '198.51.100.7').post('/flights/search', trip)).status);
    }

    expect(statuses).toContain(429);
  });

  /**
   * Saves travellers born tomorrow or in 1800, with markup or formulas as names.
   * Objective: a traveller is a plausible person: these names end up on tickets and in exports.
   */
  it('saves no impossible traveller, and no owner but the caller', async () => {
    const bad = [
      { ...traveller, firstName: '<script>' },
      { ...traveller, lastName: '=HYPERLINK' },
      { ...traveller, firstName: 'a'.repeat(21) },
      { ...traveller, firstName: '   ' },
      { ...traveller, dateOfBirth: '2999-01-01' },
      { ...traveller, dateOfBirth: '1800-01-01' },
      { ...traveller, title: 'KING' },
    ];
    for (const body of bad) await http().post('/passengers', body).expect(400);

    const saved = await http()
      .post('/passengers', { ...traveller, userId: 'someone-else', id: 'chosen-id' })
      .expect(201);

    expect(idOf(saved)).not.toBe('chosen-id');
    await http()
      .get(`/passengers/${idOf(saved)}`)
      .expect(200);
  });

  /**
   * Gives a contact e-mail of 90 000 characters.
   * Objective: nothing unbounded is stored or later mailed.
   * FLAW: the booking schema sets no maximum length on the e-mail.
   */
  it.failing('refuses an endless contact e-mail', async () => {
    const email = `${'a'.repeat(90_000)}@example.com`;

    await http().post('/bookings', aBooking(email)).expect(400);
  });
});
