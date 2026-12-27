/**
 * A thief with a stolen cookie or link, and someone who floods the sign-up.
 * Objective: a secret works once, closing an account or changing a password shuts the thief out.
 */
import type { NestExpressApplication } from '@nestjs/platform-express';
import { UserRole } from '@prisma/client';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { aBooking } from './a-booking';
import { atOnce, client, eventually, signUp, staffMember, startApp } from './app-under-test';
import { mailbox } from './outside-world';

type Account = Awaited<ReturnType<typeof signUp>>;

const tokenIn = (text: unknown) => /token=([^\s]+)/.exec(String(text))?.[1] ?? '';
const pause = () => new Promise((resolve) => setTimeout(resolve, 500));

describe('Attacking sessions, links and accounts', () => {
  let app: NestExpressApplication;
  let admin: Account;

  beforeAll(async () => {
    app = await startApp();
    admin = await staffMember(app, 'session-staff', UserRole.ADMIN);
  }, 60_000);

  afterAll(async () => {
    await app.close();
  });

  const signIn = async ({ email, password }: Account) => {
    const login = await client(app).post('/auth/login', { email, password }).expect(200);
    return String(login.headers['set-cookie']).split(';')[0] ?? '';
  };
  const refresh = (cookie: string) => client(app).post('/auth/refresh').set('Cookie', cookie);
  const userOf = (email: string) =>
    app.get(PrismaService).user.findUniqueOrThrow({ where: { email } });

  /**
   * Uses a refresh cookie, then uses the same one again, then signs out and tries the new one.
   * Objective: a copied cookie dies with its first use and with the sign-out.
   */
  it('renews a session once per cookie, and never after a sign-out', async () => {
    const cookie = await signIn(await signUp(app, 'rotate'));
    const renewed = await refresh(cookie).expect(200);
    const next = String(renewed.headers['set-cookie']).split(';')[0] ?? '';

    await refresh(cookie).expect(401);
    await client(app).post('/auth/logout').set('Cookie', next).expect(204);
    await refresh(next).expect(401);
  });

  /**
   * Fires the same refresh cookie ten times at once.
   * Objective: one copy of a cookie never yields several access tokens.
   */
  it('gives one renewal for ten simultaneous uses of one cookie', async () => {
    const cookie = await signIn(await signUp(app, 'raced'));

    const answers = await atOnce(app, () => refresh(cookie));

    expect(answers.filter((a) => a.status === 200)).toHaveLength(1);
  });

  /**
   * Changes the password on one device while another is signed in.
   * Objective: the other device is signed out, this one is not; a wrong current password changes nothing.
   */
  it('signs the other devices out on a password change', async () => {
    const owner = await signUp(app, 'changer');
    const [mine, theirs] = [await signIn(owner), await signIn(owner)];
    const change = (currentPassword: string) =>
      client(app, owner.token)
        .post('/auth/change-password', { currentPassword, newPassword: 'Another-passw0rd!' })
        .set('Cookie', mine);

    await change('wrong-password-1').expect(401);
    await change(owner.password).expect(204);

    await refresh(theirs).expect(401);
    await refresh(mine).expect(200);
  });

  /**
   * Opens one password link ten times at once, each with its own password.
   * Objective: exactly one password wins, the nine others are refused.
   */
  it('lets one of ten simultaneous uses of a password link through', async () => {
    const { email } = await signUp(app, 'linkrace');
    await client(app).post('/auth/forgot-password', { email }).expect(202);
    const mail = await eventually(() => mailbox.filter((m) => m.to === email)[1]);

    const answers = await atOnce(app, (i) =>
      client(app).post('/auth/set-password', {
        token: tokenIn(mail.text),
        password: `Raced-passw0rd-${i}`,
      }),
    );

    expect(answers.filter((a) => a.status === 204)).toHaveLength(1);
    expect(answers.filter((a) => a.status >= 500)).toEqual([]);
  });

  /**
   * Registers one address ten times at once.
   * Objective: no crash, one account, and a mailbox that is not flooded.
   */
  it('survives ten simultaneous registrations of one address', async () => {
    const email = `flood.${Date.now()}@example.com`;

    const answers = await atOnce(app, () => client(app).post('/auth/register', { email }));
    await pause();

    expect(answers.map((a) => a.status)).toEqual(Array<number>(10).fill(202));
    expect(await app.get(PrismaService).user.count({ where: { email } })).toBe(1);
    expect(mailbox.filter((m) => m.to === email).length).toBeLessThanOrEqual(3);
  });

  /**
   * Closes a customer's account while they are signed in.
   * Objective: they cannot sign in, renew their session or get a new password link.
   */
  it('shuts a closed account out of every door', async () => {
    const owner = await signUp(app, 'closed');
    const cookie = await signIn(owner);
    const { id } = await userOf(owner.email);
    await client(app, admin.token)
      .patch(`/admin/users/${id}/active`, { active: false })
      .expect(204);
    const mails = mailbox.length;

    await client(app)
      .post('/auth/login', { email: owner.email, password: owner.password })
      .expect(401);
    await refresh(cookie).expect(401);
    await client(app).post('/auth/forgot-password', { email: owner.email }).expect(202);
    await pause();
    expect(mailbox).toHaveLength(mails);
  });

  /**
   * Books with the access token of an account closed a moment ago.
   * Objective: a closed account buys nothing.
   */
  it('refuses a booking from an account that was just closed', async () => {
    const owner = await signUp(app, 'lingering');
    const { id } = await userOf(owner.email);
    await client(app, admin.token)
      .patch(`/admin/users/${id}/active`, { active: false })
      .expect(204);

    const booking = await client(app, owner.token).post('/bookings', aBooking(owner.email));

    expect(booking.status).toBeGreaterThanOrEqual(401);
  });

  /**
   * Slips a role, another e-mail and a verified flag into a profile change.
   * Objective: a customer changes their name and nothing else, and never sees a secret.
   */
  it('changes only the name through the profile', async () => {
    const owner = await signUp(app, 'climber');

    const answer = await client(app, owner.token)
      .patch('/auth/me', { firstName: 'Eve', role: 'SUPER_ADMIN', email: 'boss@example.com' })
      .expect(200);

    expect(await userOf(owner.email)).toMatchObject({ firstName: 'Eve', role: 'CLIENT' });
    expect(JSON.stringify(answer.body)).not.toMatch(/hash|password|token/i);
  });

  /**
   * Registers with a name of 50 000 characters; the profile refuses more than 50.
   * Objective: sign-up holds the same limits as the profile.
   */
  it('refuses an endless name at sign-up', async () => {
    await client(app)
      .post('/auth/register', {
        email: `long.${Date.now()}@example.com`,
        firstName: 'a'.repeat(50_000),
      })
      .expect(400);
  });

  /**
   * Guesses one account's password thirty times, each from a new address.
   * Objective: an account under attack is protected, not only an address that attacks.
   */
  it('slows down guessing that comes from many addresses', async () => {
    const { email } = await signUp(app, 'targeted');
    const statuses: number[] = [];
    for (let guess = 0; guess < 30; guess += 1) {
      const password = `wrong-password-${guess}`;
      statuses.push((await client(app).post('/auth/login', { email, password })).status);
    }

    expect(statuses).toContain(429);
  }, 30_000);

  /**
   * Puts the e-mail in the address bar and leaves it out of the body, or makes it a list.
   * Objective: the account guessed at is always the account counted.
   */
  it('counts guesses whatever way the e-mail is sent', async () => {
    const { email, password } = await signUp(app, 'sneaked');
    const address = `/auth/login?email=${encodeURIComponent(email)}`;

    for (const body of [{ password }, { password, email: '' }, { password, email: ['a'] }]) {
      await client(app).post(address, body).expect(401);
    }
  });
});
