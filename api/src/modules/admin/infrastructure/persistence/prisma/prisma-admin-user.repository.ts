import { Injectable } from '@nestjs/common';
import {
  type AdminPage,
  type AdminUser,
  type AdminUsersQuery,
  UserRole,
} from '@sky-airlines/contracts';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { AdminUserRepository } from '../../../domain/repositories/admin-user.repository';
import { toCustomer } from './mappers/admin-customer.mapper';
import { Prisma } from '@prisma/client';
import { likePattern } from './queries/like-pattern';

type Row = Omit<AdminUser, 'name' | 'createdAt'> & {
  firstName: string | null;
  lastName: string | null;
  createdAt: Date;
};

// The only sorts allowed: a column name can never be a bound parameter, so it never comes from the request.
const ORDER_BY: Record<AdminUsersQuery['sort'], Prisma.Sql> = {
  'createdAt.desc': Prisma.sql`u."createdAt" DESC`,
  'createdAt.asc': Prisma.sql`u."createdAt" ASC`,
  'name.desc': Prisma.sql`u."lastName" DESC, u."firstName" DESC`,
  'name.asc': Prisma.sql`u."lastName" ASC, u."firstName" ASC`,
};

// `q` matches the e-mail, first name or last name.
const where = ({ q }: AdminUsersQuery) => {
  if (!q) return Prisma.empty;
  const match = likePattern(q);
  return Prisma.sql`WHERE u.email ILIKE ${match} OR u."firstName" ILIKE ${match}
                    OR u."lastName" ILIKE ${match}`;
};

// Every match, for the pager.
const userCountSql = (query: AdminUsersQuery) =>
  Prisma.sql`SELECT count(*)::int AS total FROM "User" u ${where(query)}`;

// One page of accounts, each with how many bookings it made.
const userPageSql = (query: AdminUsersQuery) => Prisma.sql`
  SELECT u.id, u.email, u."firstName", u."lastName", u.role::text AS role, u."createdAt",
         (SELECT count(*)::int FROM "Booking" b WHERE b."userId" = u.id) AS bookings
  FROM "User" u
  ${where(query)}
  ORDER BY ${ORDER_BY[query.sort]}, u.id
  LIMIT ${query.perPage} OFFSET ${(query.page - 1) * query.perPage}`;

@Injectable()
export class PrismaAdminUserRepository implements AdminUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: AdminUsersQuery): Promise<AdminPage<AdminUser>> {
    const [rows, [{ total }]] = await Promise.all([
      this.prisma.$queryRaw<Row[]>(userPageSql(query)),
      this.prisma.$queryRaw<[{ total: number }]>(userCountSql(query)),
    ]);
    const items = rows.map((row) => ({
      ...toCustomer(row),
      role: row.role,
      createdAt: row.createdAt.toISOString(),
      bookings: row.bookings,
    }));
    return { items, total, pageSize: query.perPage };
  }

  async isSuperAdmin(id: string): Promise<boolean> {
    return (await this.prisma.user.count({ where: { id, role: UserRole.SUPER_ADMIN } })) > 0;
  }

  async setRole(id: string, role: UserRole): Promise<boolean> {
    const { count } = await this.prisma.user.updateMany({ where: { id }, data: { role } });
    return count > 0;
  }
}
