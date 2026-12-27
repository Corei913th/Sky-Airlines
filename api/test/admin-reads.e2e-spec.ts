/**
 * The administration's lists, read with hand-written SQL, on a real database.
 * Objective: the figures staff act on stay right, and a search box can neither widen a result nor reach the query.
 */
import type { NestExpressApplication } from '@nestjs/platform-express';
import {
  adminBookingsSchema,
  adminPaymentsSchema,
  BookingPayment,
  TodoCase,
} from '@sky-airlines/contracts';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { PaymentDetailReader } from '@/modules/admin/payments/application/queries/payment-detail.reader';
import { PaymentListReader } from '@/modules/admin/payments/application/queries/payment-list.reader';
import { OverviewReader } from '@/modules/admin/overview/application/queries/overview.reader';
import { TotalsReader } from '@/modules/admin/overview/application/queries/totals.reader';
import { BookingDetailReader } from '@/modules/admin/bookings/application/queries/booking-detail.reader';
import { BookingListReader } from '@/modules/admin/bookings/application/queries/booking-list.reader';
import { DestinationsReader } from '@/modules/admin/bookings/application/queries/destinations.reader';
import { OpenTodosReader } from '@/modules/admin/todo/application/queries/open-todos.reader';
import { TodoRepository } from '@/modules/admin/todo/domain/todo.repository';
import { startApp } from './app-under-test';

describe('The administration lists', () => {
  const tag = `reads${Date.now()}`;
  const email = `${tag}_a%b@example.com`;
  const bookingId = `${tag}-booking`;
  const page = { page: 1, perPage: 20, sort: 'createdAt.desc' } as const;
  let app: NestExpressApplication;
  let bookings: BookingListReader;
  let booking: BookingDetailReader;

  const leg = (from: string, to: string, hoursAhead: number) => ({
    originCode: from,
    originName: from,
    destinationCode: to,
    destinationName: to,
    departureAt: new Date(Date.now() + hoursAhead * 3_600_000),
    arrivalAt: new Date(Date.now() + (hoursAhead + 6) * 3_600_000),
    durationMinutes: 360,
  });

  /** The leg with its one Air France flight. */
  const flown = (slice: ReturnType<typeof leg>) => ({
    ...slice,
    segments: {
      create: {
        originCode: slice.originCode,
        originName: slice.originName,
        destinationCode: slice.destinationCode,
        destinationName: slice.destinationName,
        departureAt: slice.departureAt,
        arrivalAt: slice.departureAt,
        marketingCarrierCode: 'AF',
        marketingCarrierName: 'Air France',
        operatingCarrierCode: 'AF',
        flightNumber: '1',
        durationMinutes: 60,
      },
    },
  });

  beforeAll(async () => {
    app = await startApp();
    bookings = app.get(BookingListReader);
    booking = app.get(BookingDetailReader);
    const db = app.get(PrismaService);
    const user = await db.user.create({ data: { email } });
    // A cancelled round trip, return leg stored first, with one refused attempt and one that paid.
    await db.booking.create({
      data: {
        id: bookingId,
        userId: user.id,
        status: 'CANCELLED',
        supplierBaseAmount: 100,
        supplierTaxAmount: 0,
        supplierServiceAmount: 0,
        supplierTotalAmount: 100,
        customerTotalAmount: 72156,
        currency: 'XAF',
        slices: { create: [flown(leg('CDG', 'DLA', 200)), flown(leg('DLA', 'CDG', 100))] },
        payments: {
          create: {
            paymentReference: tag,
            status: 'SUCCEEDED',
            amount: 72156,
            amountPaid: 72156,
            currency: 'XAF',
            completedAt: new Date(),
            attempts: {
              create: (['FAILED', 'SUCCEEDED'] as const).map((status) => ({
                attemptReference: `${tag}-${status}`,
                idempotencyKey: `${tag}-${status}`,
                status,
                provider: 'NOTCHPAY' as const,
                method: 'CARD' as const,
                amount: 72156,
                currency: 'XAF',
              })),
            },
          },
        },
      },
    });
  }, 60_000);

  afterAll(async () => {
    await app.close();
  });

  /**
   * Reads a round trip that was paid on the second attempt.
   * Objective: one line, the legs in flying order, and money taken wins over the refusal before it.
   */
  it('sums a booking up in one line', async () => {
    const { items, total } = await bookings.read({ ...page, q: tag });
    expect(total).toBe(1);
    expect(items[0]).toMatchObject({
      id: bookingId,
      route: 'DLA → CDG, CDG → DLA',
      airports: 'DLA → CDG, CDG → DLA',
      // Both legs are the same airline: it is named once.
      airlines: [{ code: 'AF', name: 'Air France' }],
      payment: BookingPayment.PAID,
      total: { amount: '72156', currency: 'XAF' },
    });
  });

  /**
   * Types SQL and wildcards in the search box.
   * Objective: they are only text, so nothing matches that does not contain them, and the tables survive.
   */
  it('takes the search as text only', async () => {
    for (const q of [`' OR '1'='1`, `'; DROP TABLE "Booking"; --`, `${tag}%example`, `${tag}_%_`]) {
      await expect(bookings.read({ ...page, q })).resolves.toMatchObject({ total: 0 });
    }
    await expect(bookings.read({ ...page, q: `${tag}_a%b` })).resolves.toMatchObject({ total: 1 });
  });

  /**
   * Cancels a booking the customer paid for, then notes the refund.
   * Objective: it is listed once until a person closes it, then never again.
   */
  it('keeps a case open until it is noted', async () => {
    const todos = app.get(TodoRepository);
    const openTodos = app.get(OpenTodosReader);
    const open = async () => (await openTodos.read()).filter((t) => t.bookingId === bookingId);
    expect((await open()).map((t) => t.case)).toEqual([TodoCase.PAID_BOOKING_CLOSED]);
    const author = await app.get(PrismaService).user.findUniqueOrThrow({ where: { email } });
    await todos.close(bookingId, author.id, {
      case: TodoCase.PAID_BOOKING_CLOSED,
      note: 'refunded',
    });
    expect(await open()).toEqual([]);
  });

  /**
   * Opens the booking's page, then one that does not exist.
   * Objective: every table's rows reach it, attached to the right payment and leg, and nothing is invented.
   */
  it('loads everything about one booking', async () => {
    const found = await booking.read(bookingId);
    expect(found?.attempts.map((attempt) => attempt.status).sort()).toEqual([
      'FAILED',
      'SUCCEEDED',
    ]);
    expect(found?.slices.map((slice) => slice.origin)).toEqual(['DLA', 'CDG']);
    expect(found?.paid).toEqual({ amount: '72156', currency: 'XAF' });
    await expect(booking.read(`${bookingId}' OR '1'='1`)).resolves.toBeNull();
  });

  /**
   * Records the same alert twice, as two instances could during a deploy.
   * Objective: the real database keeps one, without an error, and the case counts as sent.
   */
  it('remembers a sent alert once', async () => {
    const todos = app.get(TodoRepository);
    const sent = () => todos.alertSent(bookingId, TodoCase.PAID_TWICE);
    await expect(sent()).resolves.toBe(false);
    const record = () => todos.recordAlert(bookingId, TodoCase.PAID_TWICE);
    await Promise.all([record(), record()]);
    await expect(sent()).resolves.toBe(true);
  });

  /**
   * Reads the counters before and after one failed booking paid on a second try.
   * Objective: each row lands under its own heading and the money collected is summed.
   */
  it('counts what the cards show', async () => {
    const counters = app.get(TotalsReader);
    const db = app.get(PrismaService);
    const before = await counters.read();
    const booking = await db.booking.findUniqueOrThrow({ where: { id: bookingId } });
    await db.booking.update({ where: { id: bookingId }, data: { status: 'FAILED' } });
    const after = await counters.read();
    // Other suites write at the same time: the counters can only be compared from below.
    expect(after.bookings.all).toBeGreaterThanOrEqual(before.bookings.all);
    expect(after.bookings.failed).toBeGreaterThanOrEqual(1);
    expect(after.payments.succeeded).toBeGreaterThanOrEqual(before.payments.succeeded);
    expect(Number(after.payments.collected.amount)).toBeGreaterThanOrEqual(72156);
    expect(after.accounts.buyers).toBeGreaterThanOrEqual(1);
    await db.booking.update({ where: { id: bookingId }, data: { status: booking.status } });
  });

  /**
   * Filters on the first leg (DLA → CDG) of the round trip, then on its return and on the wrong days.
   * Objective: the dates and destination of the way out decide; the way back never matches.
   */
  it('filters on where and when the trip starts', async () => {
    const db = app.get(PrismaService);
    const [first] = await db.bookingSlice.findMany({
      where: { bookingId },
      orderBy: { departureAt: 'asc' },
      take: 1,
    });
    const day = first.departureAt.toISOString().slice(0, 10);
    const found = async (filters: object) => {
      const query = adminBookingsSchema.parse({ q: email, ...filters });
      return (await bookings.read(query)).total;
    };

    expect(await found({ from: day, to: day, destination: 'cdg' })).toBe(1);
    expect(await found({ destination: 'DLA' })).toBe(0);
    expect(await found({ to: '2000-01-01' })).toBe(0);
    expect(await found({ from: '2999-01-01' })).toBe(0);
    expect(await app.get(DestinationsReader).read()).toContainEqual({ code: 'CDG', name: 'CDG' });
  });

  /**
   * Sends days and codes that are not ones.
   * Objective: the request is refused before any query is built.
   */
  it('refuses a filter that is not a day or an airport', () => {
    for (const filters of [
      { from: '2026-13-01' },
      { to: "x' OR 1=1" },
      { destination: 'PARIS' },
      { from: '0000-01-01' },
      { destination: 'A\0B' },
    ]) {
      expect(adminBookingsSchema.safeParse(filters).success).toBe(false);
    }
  });

  /**
   * Reads the overview after a booking was created and paid.
   * Objective: the figures add up and both events are listed, newest first.
   */
  it('tells what happened', async () => {
    const figures = await app.get(OverviewReader).read(7);
    expect(figures.paid).toBeGreaterThanOrEqual(1);
    expect(figures.refused).toBeGreaterThanOrEqual(1);
    expect(figures.conversion).toBeGreaterThanOrEqual(0);
    expect(figures.conversion).toBeLessThanOrEqual(100);
    expect(figures.daily.reduce((sum, { created }) => sum + created, 0)).toBeGreaterThanOrEqual(1);
    const times = figures.activity.map(({ at }) => at);
    expect(times).toEqual([...times].sort().reverse());
    expect(times.length).toBeGreaterThan(0);
    expect(times.length).toBeLessThanOrEqual(10);
  });

  /**
   * Opens the paid attempt of the cancelled booking, then asks for the disagreements.
   * Objective: money on a booking that is not confirmed is flagged, and no payload leaks.
   */
  it('flags money on a booking that is not confirmed', async () => {
    const payments = app.get(PaymentListReader);
    const payment = app.get(PaymentDetailReader);
    const detail = await payment.read(`${tag}-SUCCEEDED`);
    expect(detail).toMatchObject({
      mismatch: true,
      booking: { status: 'CANCELLED', total: { amount: '72156', currency: 'XAF' } },
      paid: { amount: '72156', currency: 'XAF' },
      others: [{ reference: `${tag}-FAILED` }],
    });
    expect(await payment.read("x' OR '1'='1")).toBeNull();

    const found = async (filters: object) => {
      const query = adminPaymentsSchema.parse({ q: email, ...filters });
      return (await payments.read(query)).items.map(({ status }) => status);
    };
    // Only the attempt that took the money disagrees: the refused one is normal.
    expect(await found({ mismatch: 'true' })).toEqual(['SUCCEEDED']);
    expect(await found({ mismatch: 'false' })).toHaveLength(2);
  });

  /**
   * Walks one booking through the states a payment can leave it in.
   * Objective: a ticket being issued is left alone; a short payment and a double one are flagged.
   */
  it('flags what a person must check, and only that', async () => {
    const payments = app.get(PaymentListReader);
    const payment = app.get(PaymentDetailReader);
    const db = app.get(PrismaService);
    const flagged = async () =>
      (await payments.read(adminPaymentsSchema.parse({ q: email, mismatch: 'true' }))).items
        .map(({ reference }) => reference.replace(`${tag}-`, ''))
        .sort();

    await db.booking.update({ where: { id: bookingId }, data: { status: 'CONFIRMING' } });
    expect(await flagged()).toEqual([]);

    const attempt = await db.paymentAttempt.findUniqueOrThrow({
      where: { attemptReference: `${tag}-FAILED` },
    });
    await db.paymentEvent.create({
      data: {
        paymentId: attempt.paymentId,
        attemptId: attempt.id,
        type: 'payment.complete',
        payload: {},
        occurredAt: new Date(),
      },
    });
    expect(await flagged()).toEqual(['FAILED']);

    await db.booking.update({ where: { id: bookingId }, data: { status: 'CONFIRMED' } });
    await db.paymentAttempt.update({ where: { id: attempt.id }, data: { status: 'SUCCEEDED' } });
    expect(await flagged()).toEqual(['FAILED', 'SUCCEEDED']);
    expect((await payment.read(`${tag}-SUCCEEDED`))?.paid.amount).toBe('144312');

    await db.paymentAttempt.update({ where: { id: attempt.id }, data: { status: 'FAILED' } });
    await db.paymentEvent.deleteMany({ where: { attemptId: attempt.id } });
    await db.booking.update({ where: { id: bookingId }, data: { status: 'CANCELLED' } });
  });
});
