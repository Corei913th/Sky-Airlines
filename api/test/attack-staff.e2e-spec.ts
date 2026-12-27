/**
 * Two admins clicking at the same moment, and a curious one typing anything in the address bar.
 * Objective: money is given back once, a case is closed once, and no input crashes the dashboard.
 */
import type { NestExpressApplication } from '@nestjs/platform-express';
import { UserRole } from '@prisma/client';
import { RefundDestination } from '@sky-airlines/contracts';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { aBooking, idOf } from './a-booking';
import { atOnce, client, signUp, staffMember, startApp } from './app-under-test';
import { supplier } from './outside-world';

const PRICE = 72156;

describe('Attacking the administration with haste and junk', () => {
  let app: NestExpressApplication;
  let admin: Awaited<ReturnType<typeof signUp>>;
  const staff = () => client(app, admin.token);

  beforeAll(async () => {
    app = await startApp();
    admin = await staffMember(app, 'hasty', UserRole.ADMIN);
  }, 60_000);

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => jest.clearAllMocks());

  /** A booking that was paid and then lost: the money is ours to give back. */
  async function paidBooking(name: string, status: 'FAILED' | 'CONFIRMED') {
    const who = await signUp(app, name);
    const id = idOf(
      await client(app, who.token).post('/bookings', aBooking(who.email)).expect(201),
    );
    await app.get(PrismaService).booking.update({
      where: { id },
      data: {
        status,
        duffelOrderId: status === 'CONFIRMED' ? `ord_${id}` : null,
        payments: {
          create: {
            paymentReference: `ref_${id}`,
            status: 'SUCCEEDED',
            amount: PRICE,
            amountPaid: PRICE,
            currency: 'XAF',
            completedAt: new Date(),
          },
        },
      },
    });
    return id;
  }

  const refundedOn = async (bookingId: string) => {
    const payment = await app.get(PrismaService).payment.findFirstOrThrow({ where: { bookingId } });
    return Number(payment.amountRefunded);
  };
  const audits = (bookingId: string) =>
    app.get(PrismaService).auditEntry.count({ where: { bookingId } });

  /**
   * Records ten refunds of more than half the price at once.
   * Objective: never more given back than was paid.
   */
  it('lets one of ten simultaneous big refunds through', async () => {
    const id = await paidBooking('overdraw', 'FAILED');

    const answers = await atOnce(app, (i) =>
      staff().post(`/admin/bookings/${id}/refunds`, {
        amount: '40000',
        reference: `r${i}-${id}`,
      }),
    );

    expect(answers.map((a) => a.status).sort()).toEqual([204, ...Array<number>(9).fill(422)]);
    expect(await refundedOn(id)).toBe(40000);
    expect(await audits(id)).toBe(1);
  });

  /**
   * Records one refund ten times at once, under the same reference.
   * Objective: a double click writes one refund and one journal line.
   */
  it('records a double-clicked refund once', async () => {
    const id = await paidBooking('doubleclick', 'FAILED');
    const body = { amount: '1000', reference: `same-${id}` };

    const answers = await atOnce(app, () => staff().post(`/admin/bookings/${id}/refunds`, body));

    expect(answers.filter((a) => a.status === 204)).toHaveLength(1);
    expect(answers.filter((a) => a.status >= 500)).toEqual([]);
    expect(await refundedOn(id)).toBe(1000);
  });

  const quoteFor = async (id: string) => {
    const quote = {
      id: `ore_${id}`,
      refund: { amount: '80.00', currency: 'EUR' },
      refundTo: RefundDestination.BALANCE,
      confirmedAt: null,
    };
    supplier.quoteCancellation.mockResolvedValue(quote);
    supplier.getCancellation.mockResolvedValue(quote);
    supplier.confirmCancellation.mockResolvedValue({ ...quote, confirmedAt: new Date() });
    await staff().post(`/admin/bookings/${id}/cancellation/quote`).expect(204);
    return quote.id;
  };
  const confirmTenTimes = async (id: string) => {
    const quoteId = await quoteFor(id);
    return atOnce(app, () =>
      staff().post(`/admin/bookings/${id}/cancellation/confirm`, { quoteId }),
    );
  };

  /**
   * Confirms one cancellation ten times at once.
   * Objective: the booking is cancelled and written in the journal once, with no crash.
   */
  it('cancels a booking once under ten confirmations', async () => {
    const id = await paidBooking('cancel10', 'CONFIRMED');

    const answers = await confirmTenTimes(id);

    expect(answers.filter((a) => a.status >= 500)).toEqual([]);
    expect(await audits(id)).toBe(1);
  });

  /**
   * Same attack, watching the airline.
   * Objective: the airline is asked to cancel once.
   * FLAW: nothing claims the cancellation before calling the airline.
   */
  it.failing('asks the airline to cancel only once', async () => {
    const id = await paidBooking('cancel-airline', 'CONFIRMED');

    await confirmTenTimes(id);

    expect(supplier.confirmCancellation).toHaveBeenCalledTimes(1);
  });

  /**
   * Closes one case ten times at once.
   * Objective: one note and one journal line.
   */
  it('closes a case once', async () => {
    const id = await paidBooking('handle10', 'FAILED');
    const body = { case: 'PAID_ORDER_FAILED', note: 'refunded by phone' };

    const answers = await atOnce(app, () => staff().post(`/admin/todo/${id}/handle`, body));

    expect(answers.filter((a) => a.status >= 500)).toEqual([]);
    expect(await app.get(PrismaService).bookingNote.count({ where: { bookingId: id } })).toBe(1);
    expect(await audits(id)).toBe(1);
  });

  /**
   * Types impossible pages, endless searches, SQL, prototype names and lists where a word goes.
   * Objective: every list answers 200 or 400, never 500.
   */
  it.each([
    '/admin/bookings',
    '/admin/payments',
    '/admin/users',
    '/admin/refunds',
    '/admin/journal',
  ])('survives junk in the address of %s', async (path) => {
    const junk = [
      'page=0',
      'page=-1',
      'page=1e308',
      'page=1.5',
      'perPage=100000',
      'page=1&page=2',
      'q=a&q=b',
      'q[]=a',
      'q[__proto__]=a',
      `q=${'a'.repeat(5000)}`,
      'q=\';DROP TABLE "User";--',
      'q=%25_%5C',
      'q=%00',
      'sort=constructor',
      'status=__proto__',
      'customerId[$ne]=1',
    ];

    for (const query of junk) {
      const answer = await staff().get(`${path}?${query}`);
      expect([query, answer.status < 500]).toEqual([query, true]);
    }
  });

  /**
   * Asks for periods that are reversed, endless, impossible or before the company existed.
   * Objective: a report never walks through thousands of days.
   */
  it('refuses a period that is not a reasonable one', async () => {
    for (const period of [
      'from=2026-02-01&to=2026-01-01',
      'from=2000-01-01&to=9999-12-31',
      'from=1999-12-31&to=2000-01-02',
      'from=2026-02-30&to=2026-03-01',
      'from=2026-01-01',
    ]) {
      await staff().get(`/admin/reports?${period}`).expect(400);
      await staff().get(`/admin/reports/export.csv?${period}`).expect(400);
    }
  });

  /**
   * Opens and acts on things that do not exist, with identifiers that are not identifiers.
   * Objective: "not found" or "refused", never a crash.
   */
  it('answers cleanly for things that do not exist', async () => {
    const ghost = "x' OR '1'='1";
    const answers = await Promise.all([
      staff().get(`/admin/bookings/${ghost}`),
      staff().get(`/admin/bookings/${ghost}/ticket.pdf`),
      staff().get(`/admin/bookings/${ghost}/money`),
      staff().get(`/admin/users/${ghost}`),
      staff().get(`/admin/payments/${ghost}`),
      staff().post(`/admin/bookings/${ghost}/cancellation/quote`),
      staff().post(`/admin/bookings/${ghost}/refunds`, { amount: '10', reference: 'ghost' }),
      staff().post(`/admin/todo/${ghost}/recheck`),
      staff().patch(`/admin/users/${ghost}/active`, { active: false }),
    ]);

    expect(answers.map((a, route) => [route, a.status < 500])).toEqual(
      answers.map((_, route) => [route, true]),
    );
  });

  /**
   * Reads the old account routes as super admin.
   * Objective: even the super admin never receives a password hash or a token.
   */
  it('gives no secret away with the accounts', async () => {
    const boss = await staffMember(app, 'reader', UserRole.SUPER_ADMIN);

    const list = await client(app, boss.token).get('/users').expect(200);

    expect(JSON.stringify(list.body)).not.toMatch(/hash|password|token|\$2[aby]\$/i);
  });
});
