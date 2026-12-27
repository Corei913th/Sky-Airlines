import { Injectable } from '@nestjs/common';
import {
  type AdminPage,
  type AdminUser,
  type AdminUserDetail,
  BookingStatus,
  type AdminUsersQuery,
  UserRole,
  AuditAction,
} from '@sky-airlines/contracts';
import { ENV } from '@/config/env';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { currencyDigits } from '@/modules/shared/money/currency-digits';
import { AdminUserRepository } from '../../../domain/repositories/admin-user.repository';
import { toCustomer } from './mappers/admin-customer.mapper';
import { PaymentStatus, Prisma } from '@prisma/client';
import { likePattern } from './queries/like-pattern';

type Row = Omit<AdminUser, 'name' | 'createdAt' | 'deactivatedAt'> & {
  firstName: string | null;
  lastName: string | null;
  createdAt: Date;
  deactivatedAt: Date | null;
};

type DetailRow = Row & { phone: string | null; trips: number; paid: Prisma.Decimal };

const toUser = (row: Row): AdminUser => ({
  ...toCustomer(row),
  role: row.role,
  createdAt: row.createdAt.toISOString(),
  bookings: row.bookings,
  deactivatedAt: row.deactivatedAt?.toISOString() ?? null,
});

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

// What every read of an account returns.
const ACCOUNT_COLUMNS = Prisma.sql`
  u.id, u.email, u."firstName", u."lastName", u.role::text AS role, u."createdAt", u."deactivatedAt",
  (SELECT count(*)::int FROM "Booking" b WHERE b."userId" = u.id) AS bookings`;

// One account with its latest phone, its confirmed trips and the money it really paid.
const userDetailSql = (id: string, currency: string) => Prisma.sql`
  SELECT ${ACCOUNT_COLUMNS},
         (SELECT t.phone FROM "BookingPassenger" t JOIN "Booking" b ON b.id = t."bookingId"
          WHERE b."userId" = u.id AND t.phone IS NOT NULL
          ORDER BY b."createdAt" DESC LIMIT 1) AS phone,
         (SELECT count(*)::int FROM "Booking" b
          WHERE b."userId" = u.id AND b.status::text = ${BookingStatus.CONFIRMED}) AS trips,
         (SELECT COALESCE(sum(p."amountPaid" - p."amountRefunded"), 0) FROM "Payment" p
          JOIN "Booking" b ON b.id = p."bookingId"
          WHERE b."userId" = u.id AND p.status::text = ${PaymentStatus.SUCCEEDED}
            AND p.currency = ${currency}) AS paid
  FROM "User" u WHERE u.id = ${id}`;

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

async function signOutAndSetRole(
  db: Prisma.TransactionClient,
  where: Prisma.UserWhereInput,
  role: UserRole,
) {
  await db.userSession.updateMany({ where: { user: where }, data: { isRevoked: true } });
  await db.user.updateMany({ where, data: { role } });
}

@Injectable()
export class PrismaAdminUserRepository implements AdminUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: AdminUsersQuery): Promise<AdminPage<AdminUser>> {
    const [rows, [{ total }]] = await Promise.all([
      this.prisma.$queryRaw<Row[]>(userPageSql(query)),
      this.prisma.$queryRaw<[{ total: number }]>(userCountSql(query)),
    ]);
    return { items: rows.map(toUser), total, pageSize: query.perPage };
  }

  async findById(id: string): Promise<AdminUserDetail | null> {
    const currency = ENV.PLATFORM_CURRENCY;
    const [row] = await this.prisma.$queryRaw<DetailRow[]>(userDetailSql(id, currency));
    if (!row) return null;
    const amount = row.paid.toFixed(currencyDigits(currency));
    return {
      ...toUser(row),
      phone: row.phone,
      trips: row.trips,
      totalPaid: { amount, currency },
    };
  }

  async setActive(id: string, active: boolean, authorId: string): Promise<boolean> {
    return this.prisma.$transaction(async (db) => {
      const deactivatedAt = active ? null : new Date();
      const where = { id, role: UserRole.CLIENT };
      const before = await db.user.findFirst({ where, select: { deactivatedAt: true } });
      const { count } = await db.user.updateMany({ where, data: { deactivatedAt } });
      if (count === 0) return false;
      // Closing a closed account is not an action.
      if (Boolean(before?.deactivatedAt) === active) {
        const action = active ? AuditAction.ACCOUNT_REOPENED : AuditAction.ACCOUNT_CLOSED;
        await db.auditEntry.create({ data: { action, authorId, userId: id } });
      }
      // Signed out everywhere, on closing as on reopening, and no link already mailed still works.
      await db.userSession.updateMany({ where: { userId: id }, data: { isRevoked: true } });
      await db.authToken.updateMany({
        where: { userId: id, usedAt: null },
        data: { usedAt: new Date() },
      });
      return true;
    });
  }

  async isSuperAdmin(id: string): Promise<boolean> {
    return (await this.prisma.user.count({ where: { id, role: UserRole.SUPER_ADMIN } })) > 0;
  }

  async setRole(id: string, role: UserRole, authorId: string): Promise<boolean> {
    return this.prisma.$transaction(async (db) => {
      // A deactivated account keeps its role: in the team, nobody could reopen it.
      const where = { id, deactivatedAt: null };
      const before = await db.user.findFirst({ where, select: { role: true } });
      const { count } = await db.user.updateMany({ where, data: { role } });
      // They sign in again, on the side their new role belongs to.
      await db.userSession.updateMany({ where: { userId: id }, data: { isRevoked: true } });
      if (count > 0 && before?.role !== role) {
        await db.auditEntry.create({
          data: { action: AuditAction.ROLE_CHANGED, authorId, userId: id, detail: role },
        });
      }
      return count > 0;
    });
  }

  async hasBookings(id: string): Promise<boolean> {
    return (await this.prisma.booking.count({ where: { userId: id } })) > 0;
  }

  async passwordHashOf(email: string): Promise<string | null> {
    const found = await this.prisma.passwordCredential.findFirst({ where: { user: { email } } });
    return found?.passwordHash ?? null;
  }

  async installSuperAdmin(email: string, newPasswordHash: string | null): Promise<boolean> {
    return this.prisma.$transaction(async (db) => {
      if ((await db.booking.count({ where: { user: { email } } })) > 0) return false;

      const data = { role: UserRole.SUPER_ADMIN, emailVerified: true, deactivatedAt: null };
      const before = await db.user.findUnique({ where: { email }, select: { role: true } });
      const boss = await db.user.upsert({
        where: { email },
        create: { email, ...data },
        update: data,
      });
      if (newPasswordHash) {
        const credential = { passwordHash: newPasswordHash };
        await db.passwordCredential.upsert({
          where: { userId: boss.id },
          create: { userId: boss.id, ...credential },
          update: credential,
        });
      }
      // A new password, or a new role: sessions opened before do not inherit it.
      if (newPasswordHash || before?.role !== UserRole.SUPER_ADMIN) {
        await db.userSession.updateMany({ where: { userId: boss.id }, data: { isRevoked: true } });
      }
      // A reset link sent earlier must not replace the configured password.
      await db.authToken.updateMany({
        where: { userId: boss.id, usedAt: null },
        data: { usedAt: new Date() },
      });
      const staff = { in: [UserRole.ADMIN, UserRole.SUPER_ADMIN] };
      await signOutAndSetRole(db, { role: staff, bookings: { some: {} } }, UserRole.CLIENT);
      const others = { role: UserRole.SUPER_ADMIN, id: { not: boss.id } };
      await signOutAndSetRole(db, others, UserRole.ADMIN);
      return true;
    });
  }
}
