/**
 * An intruder who wants other people's data, someone else's account, or the server down.
 * Objective: every attempt is refused with a clean 4xx; none reads, changes or crashes anything.
 */
import type { NestExpressApplication } from '@nestjs/platform-express';
import { ERROR_CODE } from '@sky-airlines/contracts';
import { aBooking, idOf, traveller } from './a-booking';
import { client, signUp, startApp } from './app-under-test';

type Refusal = { data: { code: string } };

describe('Attacking accounts, other people and the server', () => {
  let app: NestExpressApplication;
  let victim: Awaited<ReturnType<typeof signUp>>;
  let intruder: Awaited<ReturnType<typeof signUp>>;
  let bookingId = '';
  let profileId = '';

  beforeAll(async () => {
    app = await startApp();
    victim = await signUp(app, 'victim');
    intruder = await signUp(app, 'intruder');
    const http = () => client(app, victim.token);
    bookingId = idOf(await http().post('/bookings', aBooking(victim.email)).expect(201));
    profileId = idOf(await http().post('/passengers', traveller).expect(201));
  }, 60_000);

  afterAll(async () => {
    await app.close();
  });

  /**
   * Calls private routes with no token, junk, and an unsigned `alg: none` token naming the victim.
   * Objective: nothing private answers without a token we signed.
   */
  it('refuses a missing, junk or unsigned token', async () => {
    const part = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
    const [, payload] = victim.token.split('.');
    const unsigned = `${part({ alg: 'none', typ: 'JWT' })}.${payload}.`;

    for (const token of ['', 'junk', unsigned]) {
      for (const path of ['/bookings', `/bookings/${bookingId}`, '/passengers', '/auth/me']) {
        await client(app, token).get(path).expect(401);
      }
    }
  });

  /**
   * Uses the victim's identifiers with the intruder's own valid session.
   * Objective: someone else's booking or traveller looks exactly like a missing one, and stays intact.
   */
  it("never lets one customer touch another's booking or traveller", async () => {
    const http = () => client(app, intruder.token);
    await http().get(`/bookings/${bookingId}`).expect(404);
    await http().get(`/bookings/${bookingId}/ticket.pdf`).expect(404);
    await http().post(`/bookings/${bookingId}/cancel`).expect(404);
    await http()
      .post(`/bookings/${bookingId}/pay`, { method: 'CARD', acceptTerms: true })
      .expect(404);
    await http().post(`/bookings/${bookingId}/pay/verify`).expect(404);
    await http().get(`/passengers/${profileId}`).expect(404);
    await http().patch(`/passengers/${profileId}`, { firstName: 'Owned' }).expect(404);
    await http().delete(`/passengers/${profileId}`).expect(404);
    await http()
      .post('/bookings', aBooking(intruder.email, { passengers: [{ profileId }] }))
      .expect(404);

    const booking = await client(app, victim.token).get(`/bookings/${bookingId}`).expect(200);
    expect(booking.body).toMatchObject({ data: { status: 'PENDING' } });
  });

  /**
   * Registers and asks a reset for an address that exists and one that does not.
   * Objective: the answers are identical, so nobody can list who is a customer.
   */
  it('does not say whether an address has an account', async () => {
    for (const route of ['/auth/register', '/auth/forgot-password']) {
      const known = await client(app).post(route, { email: victim.email });
      const unknown = await client(app).post(route, { email: `nobody.${Date.now()}@example.com` });
      const seen = ({ status, body }: typeof known) => [
        status,
        (body as { message: string }).message,
      ];
      expect(seen(known)).toEqual(seen(unknown));
    }
  });

  /**
   * Replays the link that already set a password.
   * Objective: a link found later in a mailbox cannot take the account over.
   */
  it('accepts a password link only once', async () => {
    const replay = await client(app).post('/auth/set-password', {
      token: victim.link,
      password: 'Stolen-passw0rd!',
    });

    expect(replay.status).toBeGreaterThanOrEqual(400);
    expect(replay.status).toBeLessThan(500);
    await client(app)
      .post('/auth/login', { email: victim.email, password: victim.password })
      .expect(200);
  });

  /**
   * Guesses passwords from one address.
   * Objective: guessing is cut off after a handful of tries.
   */
  it('stops a password guesser', async () => {
    // Their own account: guesses count against it for a minute, whoever signs in next.
    const { email } = await signUp(app, 'guessed');
    const statuses: number[] = [];
    for (let guess = 0; guess < 8; guess += 1) {
      const answer = await client(app, '', '203.0.113.9').post('/auth/login', {
        email,
        password: `wrong-password-${guess}`,
      });
      statuses.push(answer.status);
    }

    expect(statuses).toContain(429);
  });

  /**
   * Sends what a fuzzer sends: NUL bytes, SQL, huge and broken bodies.
   * Objective: hostile input is the sender's error (4xx), never ours (500), and leaks no internals.
   */
  it.each([
    ['a NUL byte in a booking id', () => client(app, intruder.token).get('/bookings/%00')],
    ['a NUL byte in a traveller id', () => client(app, intruder.token).get('/passengers/%00')],
    ['SQL in an id', () => client(app, intruder.token).get("/bookings/1' OR '1'='1")],
    [
      'a NUL byte in a name',
      () =>
        client(app).post('/auth/register', {
          email: `nul.${Date.now()}@example.com`,
          firstName: 'A\u0000B',
        }),
    ],
    [
      'a NUL byte in a login',
      () =>
        client(app).post('/auth/login', { email: 'a\u0000@example.com', password: 'whatever1' }),
    ],
    [
      'broken JSON',
      () => client(app).post('/auth/login', '{"email":').set('Content-Type', 'application/json'),
    ],
    [
      'a 5 MB body',
      () => client(app).post('/auth/login', { email: 'a'.repeat(5_000_000), password: 'x' }),
    ],
    [
      'a body nested thousands of levels deep',
      () =>
        client(app)
          .post('/auth/login', `${'['.repeat(40_000)}${']'.repeat(40_000)}`)
          .set('Content-Type', 'application/json'),
    ],
    [
      'an object where text is expected',
      () => client(app).post('/auth/login', { email: { $ne: null }, password: ['x'] }),
    ],
  ])('answers %s with a 4xx', async (_attack, send) => {
    const answer = await send();

    expect(answer.status).toBeGreaterThanOrEqual(400);
    expect(answer.status).toBeLessThan(500);
    expect(JSON.stringify(answer.body)).not.toMatch(/prisma|postgres|node_modules|\bat \w+\./i);
    expect(Object.values(ERROR_CODE)).toContain((answer.body as Refusal).data.code);
  });

  /**
   * What: a wrong password, a taken address, someone else's booking, a dead link and a route that does not exist.
   * Objective: each refusal names its reason, so the web app never has to read the API's words.
   */
  it('says why, with a code, whatever is refused', async () => {
    const refusals = [
      [
        client(app).post('/auth/login', { email: victim.email, password: 'wrong-one-1' }),
        'INVALID_CREDENTIALS',
      ],
      [
        client(app).post('/auth/set-password', { token: 'x', password: 'long-enough-1' }),
        'INVALID_LINK',
      ],
      [client(app, intruder.token).get(`/bookings/${bookingId}`), 'BOOKING_NOT_FOUND'],
      [client(app, intruder.token).delete(`/passengers/${profileId}`), 'PASSENGER_NOT_FOUND'],
      [client(app, 'junk').get('/bookings'), 'UNAUTHENTICATED'],
      [client(app).get('/does-not-exist'), 'NOT_FOUND'],
    ] as const;

    for (const [request, code] of refusals) {
      expect(((await request).body as Refusal).data.code).toBe(code);
    }
  });
});
