/**
 * Someone who wants into the administration, and an admin who wants more than their role.
 * Objective: only staff read it, only a super admin changes roles, and no case disappears by mistake.
 */
import { ERROR_CODE, RefundDestination } from '@sky-airlines/contracts';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { ENV } from '@/config/env';
import { hashToken } from '@/infrastructure/security/opaque-token';
import { SessionRepository } from '@/modules/auth/domain/repositories/session.repository';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { SuperAdminService } from '@/modules/admin/customers/application/services/super-admin.service';
import { aBooking, idOf } from './a-booking';
import { client, signUp, startApp } from './app-under-test';
import { supplier } from './outside-world';
import { toReportCsv } from '@/modules/admin/reports/presentation/report-csv';

const filler = {
  paidOn: '',
  reference: '',
  email: '',
  route: '',
  status: '',
  paid: '',
  refunded: '',
  fee: '',
  currency: '',
};

type Account = Awaited<ReturnType<typeof signUp>>;
type Data<T> = { data: T };

const dataOf = <T>(response: { body: unknown }) => (response.body as Data<T>).data;

describe('The administration', () => {
  let app: NestExpressApplication;
  let customer: Account;
  let admin: Account;
  let boss: Account;
  let bookingId = '';

  async function promote(account: Account, role: 'ADMIN' | 'SUPER_ADMIN') {
    await app.get(PrismaService).user.update({ where: { email: account.email }, data: { role } });
    const { email, password } = account;
    const login = await client(app).post('/auth/admin/login', { email, password }).expect(200);
    return { ...account, token: dataOf<{ accessToken: string }>(login).accessToken };
  }

  const idByEmail = async (email: string) =>
    (await app.get(PrismaService).user.findUniqueOrThrow({ where: { email } })).id;

  beforeAll(async () => {
    app = await startApp();
    customer = await signUp(app, 'customer');
    admin = await promote(await signUp(app, 'staff'), 'ADMIN');
    boss = await promote(await signUp(app, 'boss'), 'SUPER_ADMIN');
    const created = await client(app, customer.token).post('/bookings', aBooking(customer.email));
    bookingId = idOf(created);
    // Money taken, no ticket: the case the dashboard exists for.
    await app.get(PrismaService).booking.update({
      where: { id: bookingId },
      data: {
        status: 'FAILED',
        payments: {
          create: {
            paymentReference: `ref_${bookingId}`,
            status: 'SUCCEEDED',
            amount: 72156,
            amountPaid: 72156,
            currency: 'XAF',
            completedAt: new Date(),
          },
        },
      },
    });
  }, 60_000);

  afterAll(async () => {
    await app.close();
  });

  /**
   * Calls every admin route as nobody, then as an ordinary customer.
   * Objective: 401 then 403 everywhere, including on their own booking.
   */
  it('keeps out everyone who is not staff', async () => {
    const reads = [
      '/admin/overview',
      '/admin/todo',
      '/admin/bookings',
      `/admin/bookings/${bookingId}`,
      `/admin/bookings/${bookingId}/ticket.pdf`,
      '/admin/users',
      `/admin/users/anyone`,
      '/admin/payments',
    ];
    for (const path of reads) {
      await client(app).get(path).expect(401);
      await client(app, customer.token).get(path).expect(403);
    }
    const http = () => client(app, customer.token);
    await http().post(`/admin/todo/${bookingId}/recheck`).expect(403);
    await http()
      .post(`/admin/todo/${bookingId}/handle`, { case: 'PAID_ORDER_FAILED', note: 'hidden' })
      .expect(403);
    await http()
      .patch(`/admin/users/${await idByEmail(customer.email)}/role`, { role: 'SUPER_ADMIN' })
      .expect(403);
    const anonymous = client(app);
    await anonymous.post(`/admin/todo/${bookingId}/recheck`).expect(401);
    await anonymous.post(`/admin/todo/${bookingId}/handle`, {}).expect(401);
    await anonymous.patch(`/admin/users/nope/role`, { role: 'ADMIN' }).expect(401);
  });

  /**
   * Gives the role changes to an ordinary admin.
   * Objective: only a super admin changes roles, and a forged token opens nothing.
   */
  it('keeps role changes for the super admin and refuses a forged token', async () => {
    const path = `/admin/users/${await idByEmail(customer.email)}/role`;
    await client(app, admin.token).patch(path, { role: 'ADMIN' }).expect(403);
    await client(app, `${admin.token}x`).get('/admin/payments').expect(401);
  });

  /**
   * Searches the transactions as staff, then asks for filters that do not exist.
   * Objective: a payment can be traced to its booking; junk answers 400, not 500.
   */
  it('traces the payments', async () => {
    const http = () => client(app, admin.token);
    await http().get(`/admin/payments?q=${customer.email}`).expect(200);
    await http().get('/admin/payments?status=SUCCEEDED&method=CARD&sort=amount.asc').expect(200);
    await http().get('/admin/payments?status=GONE').expect(400);
    await http().get('/admin/payments?method=CASH').expect(400);
    await http().get('/admin/payments?sort=idempotencyKey.asc').expect(400);
  });

  /**
   * An admin promotes themselves; a super admin demotes themselves.
   * Objective: both refused, so roles only move downwards from a super admin.
   */
  it('lets no one change their own way up or lock the last super admin out', async () => {
    const own = `/admin/users/${await idByEmail(admin.email)}/role`;
    await client(app, admin.token).patch(own, { role: 'SUPER_ADMIN' }).expect(403);
    const bosses = `/admin/users/${await idByEmail(boss.email)}/role`;
    await client(app, boss.token).patch(bosses, { role: 'CLIENT' }).expect(403);
    await client(app, boss.token).patch('/admin/users/nope/role', { role: 'ADMIN' }).expect(404);
    await client(app, boss.token).patch(own, { role: 'OWNER' }).expect(400);
  });

  /**
   * Reads a customer's booking as staff, by search and by identifier.
   * Objective: it is found with its owner and amounts; junk filters answer 400, not 500.
   */
  it('finds a booking', async () => {
    const http = () => client(app, admin.token);
    const list = await http().get(`/admin/bookings?q=${customer.email}`).expect(200);
    expect(dataOf<{ total: number }>(list).total).toBe(1);
    const detail = await http().get(`/admin/bookings/${bookingId}`).expect(200);
    expect(dataOf<object>(detail)).toMatchObject({
      customer: { email: customer.email },
      payment: 'PAID',
      contact: { email: expect.any(String) as string },
      paid: { currency: 'XAF' },
    });
    await http().get('/admin/bookings?page=0').expect(400);
    await http().get('/admin/bookings?status=LOST').expect(400);
    await http().get('/admin/overview?days=9999').expect(400);
    await http().get('/admin/overview?days=30').expect(200);
    await http().get('/admin/users?q=%25').expect(200);
    await http().get('/admin/bookings/nope').expect(404);
  });

  /**
   * Asks both lists to sort on columns they do not offer, or for a huge page.
   * Objective: nothing but the allowed sorts reaches the database, and a page stays bounded.
   */
  it('refuses an unknown sort and an oversized page', async () => {
    const http = () => client(app, admin.token);
    for (const list of ['/admin/bookings', '/admin/users']) {
      await http().get(`${list}?sort=password.desc`).expect(400);
      await http().get(`${list}?sort=createdAt.desc&sort=total.asc`).expect(400);
      await http().get(`${list}?perPage=10000`).expect(400);
      await http().get(`${list}?perPage=0`).expect(400);
      await http().get(`${list}?sort=createdAt.asc&perPage=50`).expect(200);
    }
    await http().get('/admin/bookings?sort=total.desc').expect(200);
    await http().get('/admin/users?sort=name.asc').expect(200);
  });

  /**
   * Closes a case without a note, then properly, twice.
   * Objective: it leaves the list only with a note, and the note stays on the booking.
   */
  it('closes a case only with a note, and keeps it', async () => {
    const http = () => client(app, admin.token);
    const open = async () => {
      const todos = await http().get('/admin/todo').expect(200);
      return dataOf<Array<{ bookingId: string; case: string }>>(todos)
        .filter((todo) => todo.bookingId === bookingId)
        .map((todo) => todo.case);
    };
    const handle = `/admin/todo/${bookingId}/handle`;
    expect(await open()).toEqual(['PAID_ORDER_FAILED']);

    await http().post(handle, { case: 'PAID_ORDER_FAILED', note: '   ' }).expect(400);
    await http().post(handle, { case: 'PAID_TWICE', note: 'not happening' }).expect(404);
    await http().post(handle, { case: 'PAID_ORDER_FAILED', note: 'Refunded' }).expect(204);
    await http().post(handle, { case: 'PAID_ORDER_FAILED', note: 'Again' }).expect(404);

    expect(await open()).toEqual([]);
    const detail = await http().get(`/admin/bookings/${bookingId}`).expect(200);
    expect(dataOf<{ notes: object[] }>(detail).notes).toMatchObject([{ note: 'Refunded' }]);
  });

  /**
   * Staff try the public sign-in, a customer tries the administration's.
   * Objective: each door refuses the other side, with the answer a wrong password gets.
   */
  it('keeps each side behind its own sign-in', async () => {
    const refused = async (path: string, account: Account, password = account.password) => {
      const answer = await client(app).post(path, { email: account.email, password }).expect(401);
      expect(answer.body).toMatchObject({ data: { code: ERROR_CODE.INVALID_CREDENTIALS } });
      expect(answer.headers['set-cookie']).toBeUndefined();
    };
    await refused('/auth/login', admin);
    await refused('/auth/login', boss);
    await refused('/auth/admin/login', customer);
    await refused('/auth/admin/login', admin, 'wrong-one-1');
  });

  /**
   * Staff try to buy, and the super admin tries to hire a customer who has booked.
   * Objective: no account is ever both.
   */
  it('never lets an account be both staff and customer', async () => {
    for (const staff of [admin, boss]) {
      const http = () => client(app, staff.token);
      await http().post('/bookings', aBooking(staff.email)).expect(403);
      await http().get('/bookings').expect(403);
      await http()
        .post(`/bookings/${bookingId}/pay`, { method: 'CARD', acceptTerms: true })
        .expect(403);
      await http().get('/passengers').expect(403);
    }
    const path = `/admin/users/${await idByEmail(customer.email)}/role`;
    await client(app, boss.token).patch(path, { role: 'ADMIN' }).expect(409);
    await client(app, boss.token).patch(path, { role: 'SUPER_ADMIN' }).expect(400);
  });

  /**
   * The server is configured with a super admin, after an admin had made a booking.
   * Objective: that account signs in, is the only super admin, and no one who booked stays staff.
   */
  it('sets up the only super admin and sends buyers back to being customers', async () => {
    const db = app.get(PrismaService);
    const roleOf = async (email: string) =>
      (await db.user.findUniqueOrThrow({ where: { email } })).role;
    await db.user.update({ where: { email: customer.email }, data: { role: 'ADMIN' } });
    const setUp = async (email: string, password: string) => {
      Object.assign(ENV, { SUPER_ADMIN_EMAIL: email, SUPER_ADMIN_PASSWORD: password });
      await app.get(SuperAdminService).onApplicationBootstrap();
    };
    const email = `root.${Date.now()}@example.com`;

    await setUp(customer.email, 'Root-passw0rd!');
    await expect(roleOf(customer.email)).resolves.toBe('ADMIN');
    await setUp(email.toUpperCase(), 'short');
    await expect(db.user.count({ where: { email } })).resolves.toBe(0);

    await setUp(email.toUpperCase(), 'Root-passw0rd!');
    const signIn = (password: string) => client(app).post('/auth/admin/login', { email, password });
    await signIn('Root-passw0rd!').expect(200);
    await expect(roleOf(customer.email)).resolves.toBe('CLIENT');
    await expect(roleOf(boss.email)).resolves.toBe('ADMIN');
    await expect(roleOf(admin.email)).resolves.toBe('ADMIN');

    // The password is the server's: it cannot be changed from the application.
    const opened = dataOf<{ accessToken: string }>(await signIn('Root-passw0rd!'));
    await client(app, opened.accessToken)
      .post('/auth/change-password', {
        currentPassword: 'Root-passw0rd!',
        newPassword: 'Mine-passw0rd!',
      })
      .expect(403);

    await setUp(email, 'Other-passw0rd!');
    await signIn('Root-passw0rd!').expect(401);
    await signIn('Other-passw0rd!').expect(200);
    Object.assign(ENV, { SUPER_ADMIN_EMAIL: '', SUPER_ADMIN_PASSWORD: '' });
  });

  /**
   * Closes a customer's account while they are signed in, then reopens it.
   * Objective: no sign-in, session or mailed link survives; the bookings stay; staff cannot be closed.
   */
  it('closes and reopens a customer account, never a staff one', async () => {
    const db = app.get(PrismaService);
    const id = await idByEmail(customer.email);
    const { email, password } = customer;
    const path = `/admin/users/${id}/active`;
    await client(app, customer.token).patch(path, { active: false }).expect(403);
    await client(app, admin.token)
      .patch(`/admin/users/${await idByEmail(boss.email)}/active`, { active: false })
      .expect(404);

    await client(app, admin.token).patch(path, { active: false }).expect(204);
    await client(app).post('/auth/login', { email, password }).expect(401);
    expect(await db.userSession.count({ where: { userId: id, isRevoked: false } })).toBe(0);
    await client(app).post('/auth/forgot-password', { email }).expect(202);
    expect(await db.authToken.count({ where: { userId: id, usedAt: null } })).toBe(0);
    const closed = dataOf<{ deactivatedAt: string | null; bookings: number; totalPaid: object }>(
      await client(app, admin.token).get(`/admin/users/${id}`).expect(200),
    );
    expect(closed.deactivatedAt).not.toBeNull();
    expect(closed.bookings).toBeGreaterThanOrEqual(1);
    expect(closed.totalPaid).toEqual({ amount: '72156', currency: 'XAF' });

    // A session slipped in by a sign-in that was under way: it cannot be renewed.
    const token = `late_${id}`;
    await db.userSession.create({
      data: {
        userId: id,
        sessionToken: hashToken(token),
        expiresAt: new Date(Date.now() + 60_000),
      },
    });
    expect(await app.get(SessionRepository).findByTokenHash(hashToken(token))).toBeNull();

    await client(app, admin.token).patch(path, { active: true }).expect(204);
    expect(await db.userSession.count({ where: { userId: id, isRevoked: false } })).toBe(0);
    await client(app).post('/auth/login', { email, password }).expect(200);
  });

  /**
   * Looks one customer up by the phone of a traveller, then lists only their lines.
   * Objective: the search finds them, and the customer filter shows nobody else's money.
   */
  it('finds a customer by phone and lists only their lines', async () => {
    const id = await idByEmail(customer.email);
    const get = async (path: string) =>
      dataOf<{ total: number; items: Array<{ id?: string; customer?: { id: string } }> }>(
        await client(app, admin.token).get(path).expect(200),
      );
    const { phone } = await app
      .get(PrismaService)
      .bookingPassenger.findFirstOrThrow({ where: { bookingId, phone: { not: null } } });
    const found = await get(`/admin/users?q=${encodeURIComponent(phone ?? '')}&perPage=50`);
    expect(found.total).toBeGreaterThanOrEqual(1);

    for (const path of ['/admin/bookings', '/admin/payments']) {
      const { items } = await get(`${path}?customerId=${id}&perPage=50`);
      expect(items.every(({ customer: owner }) => owner?.id === id)).toBe(true);
      expect((await get(`${path}?customerId=nobody`)).total).toBe(0);
    }
  });

  /**
   * Cancels a confirmed, paid booking and gives the money back, trying to take more than was paid.
   * Objective: a quote changes nothing, confirming twice cancels once, and no refund exceeds what
   * was paid or is recorded twice.
   */
  it('cancels once and never refunds more than was paid', async () => {
    const db = app.get(PrismaService);
    const staff = () => client(app, admin.token);
    const path = `/admin/bookings/${bookingId}`;
    const quote = {
      id: `ore_${bookingId}`,
      refund: { amount: '80.00', currency: 'EUR' },
      refundTo: RefundDestination.BALANCE,
      confirmedAt: null,
    };
    supplier.quoteCancellation.mockResolvedValue(quote);
    supplier.getCancellation.mockResolvedValue(quote);
    supplier.confirmCancellation.mockResolvedValue({ ...quote, confirmedAt: new Date() });
    await db.booking.update({
      where: { id: bookingId },
      data: { status: 'CONFIRMED', duffelOrderId: `ord_${bookingId}` },
    });
    for (const route of ['cancellation/quote', 'cancellation/confirm', 'refunds']) {
      await client(app, customer.token).post(`${path}/${route}`, {}).expect(403);
      await client(app).post(`${path}/${route}`, {}).expect(401);
    }

    await staff().post(`${path}/cancellation/confirm`, { quoteId: quote.id }).expect(409);
    await staff().post(`${path}/cancellation/quote`).expect(204);
    expect((await db.booking.findUniqueOrThrow({ where: { id: bookingId } })).status).toBe(
      'CONFIRMED',
    );
    await staff().post(`${path}/cancellation/confirm`, { quoteId: 'another' }).expect(409);
    await staff().post(`${path}/cancellation/confirm`, { quoteId: quote.id }).expect(204);
    await staff().post(`${path}/cancellation/confirm`, { quoteId: quote.id }).expect(204);
    expect(supplier.confirmCancellation).toHaveBeenCalledTimes(1);
    expect((await db.booking.findUniqueOrThrow({ where: { id: bookingId } })).status).toBe(
      'CANCELLED',
    );
    await staff().post(`${path}/cancellation/quote`).expect(409);
    await db.booking.update({ where: { id: bookingId }, data: { status: 'PENDING' } });
    await staff().post(`${path}/refunds`, { amount: '10', reference: 'rf-early' }).expect(422);
    await db.booking.update({ where: { id: bookingId }, data: { status: 'CANCELLED' } });

    const refund = (amount: string, reference: string) =>
      staff().post(`${path}/refunds`, { amount, reference });
    for (const amount of ['0', '-5', '1e9', "1' OR '1'='1"]) {
      await refund(amount, 'rf-bad').expect(400);
    }
    await refund('72157', 'rf-too-much').expect(422);
    await refund('2000', `rf-${bookingId}`).expect(204);
    await refund('2000', `rf-${bookingId}`).expect(409);
    // Part of the money is still held: the case stays open.
    const still = dataOf<Array<{ bookingId: string }>>(
      await staff().get('/admin/todo').expect(200),
    );
    expect(still.map((item) => item.bookingId)).toContain(bookingId);
    // Two at once for all that is left: only one may pass.
    const both = await Promise.all([
      refund('70156', `a-${bookingId}`),
      refund('70156', `b-${bookingId}`),
    ]);
    expect(both.map(({ status }) => status).sort()).toEqual([204, 422]);
    const money = dataOf<{ refundable: { amount: string }; refunds: unknown[] }>(
      await staff().get(`${path}/money`).expect(200),
    );
    expect(money.refundable.amount).toBe('0');
    await client(app, customer.token).get('/admin/refunds').expect(403);
    const listed = dataOf<{ items: Array<{ bookingId: string; left: { amount: string } }> }>(
      await staff()
        .get(`/admin/refunds?q=${encodeURIComponent(customer.email)}`)
        .expect(200),
    );
    expect(listed.items).toEqual([
      expect.objectContaining({ bookingId, left: expect.objectContaining({ amount: '0' }) }),
    ]);
    expect(money.refunds).toHaveLength(2);
    // Each action is written once, under the name of who did it; a refused one leaves nothing.
    await client(app, customer.token).get('/admin/journal').expect(403);
    const journal = dataOf<{ items: Array<{ action: string; author: string }> }>(
      await staff().get(`/admin/journal?bookingId=${bookingId}`).expect(200),
    );
    expect(journal.items.map(({ action }) => action).sort()).toEqual([
      'BOOKING_CANCELLED',
      'CASE_HANDLED',
      'REFUND_RECORDED',
      'REFUND_RECORDED',
    ]);
    expect(journal.items[0]?.author).toBe(admin.email);
    // The report's totals are the sum of the exported lines.
    const day = new Date().toISOString().slice(0, 10);
    const period = `from=${day}&to=${day}`;
    const report = dataOf<Record<'collected' | 'refunded' | 'fees', { amount: string }>>(
      await staff().get(`/admin/reports?${period}`).expect(200),
    );
    const csv = await staff().get(`/admin/reports/export.csv?${period}`).expect(200);
    const rows = csv.text
      .trim()
      .split('\r\n')
      .slice(1)
      .map((row) => row.split(';').map((cell) => cell.slice(1, -1)));
    const total = (column: number) => rows.reduce((sum, row) => sum + Number(row[column]), 0);
    expect(Number(report.collected.amount)).toBeGreaterThan(0);
    expect(total(5)).toBe(Number(report.collected.amount));
    expect(total(6)).toBe(Number(report.refunded.amount));
    expect(total(7)).toBe(Number(report.fees.amount));
    const open = dataOf<Array<{ bookingId: string }>>(await staff().get('/admin/todo').expect(200));
    expect(open.map((item) => item.bookingId)).not.toContain(bookingId);
  });

  /**
   * Reads the report and exports it, as staff and as a customer, with impossible periods.
   * Objective: staff only, bounded periods, and no spreadsheet formula in the file.
   */
  it('keeps the reports to staff and the export harmless', async () => {
    const day = new Date().toISOString().slice(0, 10);
    const lastYear = new Date(Date.now() - 300 * 24 * 60 * 60_000).toISOString().slice(0, 10);
    const period = `from=${lastYear}&to=${day}`;
    for (const path of ['/admin/reports', '/admin/reports/export.csv']) {
      await client(app).get(`${path}?${period}`).expect(401);
      await client(app, customer.token).get(`${path}?${period}`).expect(403);
      await client(app, admin.token).get(`${path}?from=2020-01-01&to=${day}`).expect(400);
      await client(app, admin.token).get(`${path}?from=${day}&to=${lastYear}`).expect(400);
    }
    await client(app, admin.token).get(`/admin/reports?${period}`).expect(200);
    const file = await client(app, admin.token)
      .get(`/admin/reports/export.csv?${period}`)
      .expect(200)
      .expect('Content-Type', /text\/csv/);
    expect(file.text).toContain('Payé le');
    expect(toReportCsv([{ ...filler, email: '=1+1' }])).toContain(`"'=1+1"`);
  });

  /**
   * Calls the former account routes as the super admin would.
   * Objective: no account can be created, edited or deleted outside the journaled routes.
   */
  it('has no route left that changes an account without a trace', async () => {
    const staff = client(app, admin.token);
    await staff.post('/users', { email: 'ghost@example.com' }).expect(404);
    await staff.patch(`/users/${customer.email}`, { firstName: 'X' }).expect(404);
    await staff.delete(`/users/${customer.email}`).expect(404);
  });

  /**
   * Reads and tunes the notifications as a visitor, a customer and an admin.
   * Objective: staff only, a case can never be turned off, and reading empties the unread count.
   */
  it('keeps notifications to staff and cases always on', async () => {
    await client(app).get('/admin/notifications').expect(401);
    await client(app, customer.token).get('/admin/notifications').expect(403);
    await client(app, customer.token).post('/admin/notifications/seen').expect(403);
    const staff = client(app, admin.token);
    const listed = async () =>
      dataOf<{ unread: number; items: Array<{ type: string }> }>(
        await staff.get('/admin/notifications').expect(200),
      );
    await staff.put('/admin/notifications/choices', { hidden: ['CASE'], emailed: [] }).expect(400);
    await staff.post('/admin/notifications/seen').expect(204);
    // Only the open cases stay counted once the list is read.
    const { unread, items } = await listed();
    expect(unread).toBe(items.filter(({ type }) => type === 'CASE').length);
    expect(dataOf(await staff.get('/admin/notifications/choices').expect(200))).toEqual({
      hidden: [],
      emailed: [],
    });
  });
});
