import { Injectable } from '@nestjs/common';
import type {
  AdminBookingDetail,
  AdminBookingRow,
  AdminBookingsQuery,
  AdminPage,
} from '@sky-airlines/contracts';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { BookingMapper } from '../../../../bookings/infrastructure/persistence/prisma/mappers/booking.mapper';
import { AdminBookingRepository } from '../../../domain/repositories/admin-booking.repository';
import { type AdminBookingRecord, toBookingDetail } from './mappers/admin-booking-detail.mapper';
import {
  type BookingSegment,
  type BookingSlice,
  type Payment,
  type PaymentAttempt,
  type PaymentEvent,
  PaymentStatus,
  Prisma,
} from '@prisma/client';
import {
  type Airline,
  type AdminDestination,
  BookingPayment,
  type BookingStatus,
} from '@sky-airlines/contracts';
import { currencyDigits } from '@/modules/shared/money/currency-digits';
import { LIVE_ATTEMPT_STATUSES } from '../../../../payments/infrastructure/persistence/prisma/live-attempt';
import { CUSTOMER_COLUMNS, type CustomerRow, customerOf } from './mappers/admin-customer.mapper';
import { likePattern } from './queries/like-pattern';

/** A row of `bookingPageSql`. */
interface BookingListRecord extends CustomerRow {
  id: string;
  bookingReference: string | null;
  status: BookingStatus;
  payment: BookingPayment;
  customerTotalAmount: Prisma.Decimal;
  currency: string;
  createdAt: Date;
  route: string | null;
  airports: string | null;
  airlines: Airline[] | null;
  departingAt: Date | null;
}

const toBookingRow = (row: BookingListRecord): AdminBookingRow => ({
  id: row.id,
  reference: row.bookingReference,
  status: row.status,
  payment: row.payment,
  total: {
    amount: row.customerTotalAmount.toFixed(currencyDigits(row.currency)),
    currency: row.currency,
  },
  customer: customerOf(row),
  route: row.route ?? '',
  airports: row.airports ?? '',
  airlines: row.airlines ?? [],
  // The airport's local time, stored as if it were UTC: it carries no offset.
  departingAt: row.departingAt?.toISOString().slice(0, 19) ?? null,
  createdAt: row.createdAt.toISOString(),
});

// The only sorts allowed: a column name can never be a bound parameter, so it never comes from the request.
const ORDER_BY: Record<AdminBookingsQuery['sort'], Prisma.Sql> = {
  'createdAt.desc': Prisma.sql`b."createdAt" DESC`,
  'createdAt.asc': Prisma.sql`b."createdAt" ASC`,
  'total.desc': Prisma.sql`b."customerTotalAmount" DESC`,
  'total.asc': Prisma.sql`b."customerTotalAmount" ASC`,
};

// Column `payment`. Paid wins over an attempt under way, which wins over refused attempts.
const PAYMENT_STATE = Prisma.sql`
  CASE
    WHEN EXISTS (SELECT 1 FROM "Payment" p WHERE p."bookingId" = b.id
                 AND p.status = ${PaymentStatus.SUCCEEDED}::"PaymentStatus") THEN ${BookingPayment.PAID}
    WHEN EXISTS (SELECT 1 FROM "Payment" p JOIN "PaymentAttempt" a ON a."paymentId" = p.id
                 WHERE p."bookingId" = b.id AND a.status::text IN (${Prisma.join(LIVE_ATTEMPT_STATUSES)}))
      THEN ${BookingPayment.UNDER_WAY}
    WHEN EXISTS (SELECT 1 FROM "Payment" p JOIN "PaymentAttempt" a ON a."paymentId" = p.id
                 WHERE p."bookingId" = b.id) THEN ${BookingPayment.FAILED}
    ELSE ${BookingPayment.NONE}
  END`;

// Columns `route` ("DLA → CDG, CDG → DLA"), `airports`, `airlines` and `departingAt`, in flying order.
// LATERAL: computed per booking, so a round trip stays on one line.
const ITINERARY = Prisma.sql`
  LEFT JOIN LATERAL (
    SELECT string_agg(s."originCode" || ' → ' || s."destinationCode", ', ' ORDER BY s."departureAt") AS route,
           string_agg(s."originName" || ' → ' || s."destinationName", ', ' ORDER BY s."departureAt") AS airports,
           min(s."departureAt") AS "departingAt",
           (SELECT json_agg(DISTINCT jsonb_build_object(
                     'code', g."marketingCarrierCode",
                     'name', COALESCE(g."marketingCarrierName", g."marketingCarrierCode")))
            FROM "BookingSegment" g JOIN "BookingSlice" x ON x.id = g."sliceId"
            WHERE x."bookingId" = b.id) AS airlines
    FROM "BookingSlice" s WHERE s."bookingId" = b.id
  ) itinerary ON TRUE`;

// A booking's first leg: when it leaves and where it goes, as the list's columns read.
const firstLeg = ({ from, to, destination }: AdminBookingsQuery) => {
  if (!from && !to && !destination) return Prisma.empty;
  return Prisma.sql`AND EXISTS (
    SELECT 1 FROM (SELECT "destinationCode", "departureAt" FROM "BookingSlice"
                   WHERE "bookingId" = b.id ORDER BY "departureAt" LIMIT 1) f
    WHERE TRUE
    ${from ? Prisma.sql`AND f."departureAt" >= ${from}::date` : Prisma.empty}
    ${to ? Prisma.sql`AND f."departureAt" < ${to}::date + 1` : Prisma.empty}
    ${destination ? Prisma.sql`AND f."destinationCode" = ${destination}` : Prisma.empty})`;
};

// Filters shared by the page and its total; nothing asked means no condition.
const where = (query: AdminBookingsQuery) => {
  const { q, status, customerId } = query;
  const match = q ? likePattern(q) : null;
  return Prisma.sql`
    WHERE TRUE
    ${status ? Prisma.sql`AND b.status = ${status}::"BookingStatus"` : Prisma.empty}
    ${match ? Prisma.sql`AND (b."bookingReference" ILIKE ${match} OR u.email ILIKE ${match})` : Prisma.empty}
    ${customerId ? Prisma.sql`AND b."userId" = ${customerId}` : Prisma.empty}
    ${firstLeg(query)}`;
};

// Where any booking's first leg lands, each airport once.
const DESTINATIONS = Prisma.sql`
  SELECT f.code, min(f.name) AS name
  FROM (SELECT DISTINCT ON ("bookingId") "destinationCode" AS code, "destinationName" AS name
        FROM "BookingSlice" ORDER BY "bookingId", "departureAt") f
  GROUP BY f.code
  ORDER BY name`;

// Every match, for the pager.
const bookingCountSql = (query: AdminBookingsQuery) =>
  Prisma.sql`SELECT count(*)::int AS total
  FROM "Booking" b JOIN "User" u ON u.id = b."userId" ${where(query)}`;

// One page of the list: the booking, its customer and the computed columns above.
const bookingPageSql = (query: AdminBookingsQuery) => Prisma.sql`
  SELECT b.id, b."bookingReference", b.status::text AS status, b."customerTotalAmount", b.currency,
         b."createdAt", ${CUSTOMER_COLUMNS}, ${PAYMENT_STATE} AS payment,
         itinerary.route, itinerary.airports, itinerary.airlines, itinerary."departingAt"
  FROM "Booking" b
  JOIN "User" u ON u.id = b."userId"
  ${ITINERARY}
  ${where(query)}
  ORDER BY ${ORDER_BY[query.sort]}, b.id
  LIMIT ${query.perPage} OFFSET ${(query.page - 1) * query.perPage}`;

@Injectable()
export class PrismaAdminBookingRepository implements AdminBookingRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly bookingMapper: BookingMapper,
  ) {}

  async list(query: AdminBookingsQuery): Promise<AdminPage<AdminBookingRow>> {
    const [rows, [{ total }]] = await Promise.all([
      this.prisma.$queryRaw<BookingListRecord[]>(bookingPageSql(query)),
      this.prisma.$queryRaw<[{ total: number }]>(bookingCountSql(query)),
    ]);
    return { items: rows.map(toBookingRow), total, pageSize: query.perPage };
  }

  destinations(): Promise<AdminDestination[]> {
    return this.prisma.$queryRaw<AdminDestination[]>(DESTINATIONS);
  }

  async findById(id: string): Promise<AdminBookingDetail | null> {
    const row = await this.load(id);
    return row ? toBookingDetail(row, this.bookingMapper.toDomain(row)) : null;
  }

  // One plain query per table: the columns keep their types, and no join multiplies the rows.
  // Slices get their segments, payments their attempts and events, in memory.
  private async load(id: string): Promise<AdminBookingRecord | null> {
    const db = this.prisma;
    const [booking] = await db.$queryRaw<AdminBookingRecord[]>`
      SELECT b.*, ${CUSTOMER_COLUMNS}
      FROM "Booking" b JOIN "User" u ON u.id = b."userId"
      WHERE b.id = ${id}`;
    if (!booking) return null;

    const [passengers, services, slices, segments, payments, attempts, events, notes] =
      await Promise.all([
        db.$queryRaw<AdminBookingRecord['passengers']>`
          SELECT * FROM "BookingPassenger" WHERE "bookingId" = ${id}`,
        db.$queryRaw<AdminBookingRecord['services']>`
          SELECT * FROM "BookingService" WHERE "bookingId" = ${id}`,
        db.$queryRaw<BookingSlice[]>`
          SELECT * FROM "BookingSlice" WHERE "bookingId" = ${id}`,
        db.$queryRaw<BookingSegment[]>`
          SELECT g.* FROM "BookingSegment" g JOIN "BookingSlice" s ON s.id = g."sliceId"
          WHERE s."bookingId" = ${id}`,
        db.$queryRaw<Payment[]>`SELECT * FROM "Payment" WHERE "bookingId" = ${id}`,
        db.$queryRaw<PaymentAttempt[]>`
          SELECT a.* FROM "PaymentAttempt" a JOIN "Payment" p ON p.id = a."paymentId"
          WHERE p."bookingId" = ${id} ORDER BY a."createdAt"`,
        db.$queryRaw<PaymentEvent[]>`
          SELECT e."paymentId", e.type, e."occurredAt"
          FROM "PaymentEvent" e JOIN "Payment" p ON p.id = e."paymentId"
          WHERE p."bookingId" = ${id} ORDER BY e."occurredAt"`,
        db.$queryRaw<AdminBookingRecord['notes']>`
          SELECT n.*, u.email AS "authorEmail"
          FROM "BookingNote" n JOIN "User" u ON u.id = n."authorId"
          WHERE n."bookingId" = ${id} ORDER BY n."createdAt"`,
      ]);

    return {
      ...booking,
      passengers,
      services,
      slices: slices.map((slice) => ({
        ...slice,
        segments: segments.filter((segment) => segment.sliceId === slice.id),
      })),
      payments: payments.map((payment) => ({
        ...payment,
        attempts: attempts.filter((attempt) => attempt.paymentId === payment.id),
        events: events.filter((event) => event.paymentId === payment.id),
      })),
      notes,
    };
  }
}
