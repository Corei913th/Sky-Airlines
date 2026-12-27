import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { AdminBookingRow, AdminBookingsQuery, AdminPage } from '@sky-airlines/contracts';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { CUSTOMER_COLUMNS } from '../../../infrastructure/persistence/prisma/mappers/admin-customer.mapper';
import { likePattern } from '../../../infrastructure/persistence/prisma/queries/like-pattern';
import { BookingListReader } from '../../application/queries/booking-list.reader';
import { type BookingListRecord, toBookingRow } from '../mappers/booking-row.mapper';
import { ITINERARY, PAYMENT_STATE } from './booking-columns.sql';

// The only sorts allowed: a column name can never be a bound parameter, so it never comes from the request.
const ORDER_BY: Record<AdminBookingsQuery['sort'], Prisma.Sql> = {
  'createdAt.desc': Prisma.sql`b."createdAt" DESC`,
  'createdAt.asc': Prisma.sql`b."createdAt" ASC`,
  'total.desc': Prisma.sql`b."customerTotalAmount" DESC`,
  'total.asc': Prisma.sql`b."customerTotalAmount" ASC`,
};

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

// Every match, for the pager.
const bookingCountSql = (query: AdminBookingsQuery) =>
  Prisma.sql`SELECT count(*)::int AS total
  FROM "Booking" b JOIN "User" u ON u.id = b."userId" ${where(query)}`;

// One page of the list: the booking, its customer and the computed columns.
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
export class PrismaBookingListReader implements BookingListReader {
  constructor(private readonly prisma: PrismaService) {}

  async read(query: AdminBookingsQuery): Promise<AdminPage<AdminBookingRow>> {
    const [rows, [{ total }]] = await Promise.all([
      this.prisma.$queryRaw<BookingListRecord[]>(bookingPageSql(query)),
      this.prisma.$queryRaw<[{ total: number }]>(bookingCountSql(query)),
    ]);
    return { items: rows.map(toBookingRow), total, pageSize: query.perPage };
  }
}
