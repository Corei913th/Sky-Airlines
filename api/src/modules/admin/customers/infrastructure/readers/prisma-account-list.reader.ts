import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { AdminPage, AdminUser, AdminUsersQuery } from '@sky-airlines/contracts';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { likePattern } from '../../../infrastructure/persistence/prisma/queries/like-pattern';
import { AccountListReader } from '../../application/queries/account-list.reader';
import { type AccountRow, toAccount } from '../mappers/account.mapper';
import { ACCOUNT_COLUMNS } from './account-columns.sql';

// The only sorts allowed: a column name can never be a bound parameter, so it never comes from the request.
const ORDER_BY: Record<AdminUsersQuery['sort'], Prisma.Sql> = {
  'createdAt.desc': Prisma.sql`u."createdAt" DESC`,
  'createdAt.asc': Prisma.sql`u."createdAt" ASC`,
  'name.desc': Prisma.sql`u."lastName" DESC, u."firstName" DESC`,
  'name.asc': Prisma.sql`u."lastName" ASC, u."firstName" ASC`,
};

// `q` matches the e-mail, a name, or a phone given for one of their trips.
const where = ({ q }: AdminUsersQuery) => {
  if (!q) return Prisma.empty;
  const match = likePattern(q);
  return Prisma.sql`WHERE u.email ILIKE ${match} OR u."firstName" ILIKE ${match}
    OR u."lastName" ILIKE ${match}
    OR EXISTS (SELECT 1 FROM "BookingPassenger" t JOIN "Booking" b ON b.id = t."bookingId"
               WHERE b."userId" = u.id AND t.phone ILIKE ${match})`;
};

// Every match, for the pager.
const userCountSql = (query: AdminUsersQuery) =>
  Prisma.sql`SELECT count(*)::int AS total FROM "User" u ${where(query)}`;

// One page of accounts, each with how many bookings it made.
const userPageSql = (query: AdminUsersQuery) => Prisma.sql`
  SELECT ${ACCOUNT_COLUMNS}
  FROM "User" u
  ${where(query)}
  ORDER BY ${ORDER_BY[query.sort]}, u.id
  LIMIT ${query.perPage} OFFSET ${(query.page - 1) * query.perPage}`;

@Injectable()
export class PrismaAccountListReader implements AccountListReader {
  constructor(private readonly prisma: PrismaService) {}

  async read(query: AdminUsersQuery): Promise<AdminPage<AdminUser>> {
    const [rows, [{ total }]] = await Promise.all([
      this.prisma.$queryRaw<AccountRow[]>(userPageSql(query)),
      this.prisma.$queryRaw<[{ total: number }]>(userCountSql(query)),
    ]);
    return { items: rows.map(toAccount), total, pageSize: query.perPage };
  }
}
