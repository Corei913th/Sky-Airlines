import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import type { AdminPage, AdminUser, AdminUsersQuery, UserRole } from '@sky-airlines/contracts';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { AdminUserRepository } from '../../../domain/repositories/admin-user.repository';
import { toCustomer } from './mappers/admin-customer.mapper';

const ORDER_BY = {
  'createdAt.desc': [{ createdAt: 'desc' }],
  'createdAt.asc': [{ createdAt: 'asc' }],
  'name.desc': [{ lastName: 'desc' }, { firstName: 'desc' }],
  'name.asc': [{ lastName: 'asc' }, { firstName: 'asc' }],
} satisfies Record<AdminUsersQuery['sort'], Prisma.UserOrderByWithRelationInput[]>;

@Injectable()
export class PrismaAdminUserRepository implements AdminUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async list({ page, perPage, sort, q }: AdminUsersQuery): Promise<AdminPage<AdminUser>> {
    const match = { contains: q, mode: 'insensitive' as const };
    const where: Prisma.UserWhereInput = q
      ? { OR: [{ email: match }, { firstName: match }, { lastName: match }] }
      : {};
    const [rows, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          createdAt: true,
          _count: { select: { bookings: true } },
        },
        orderBy: ORDER_BY[sort],
        skip: (page - 1) * perPage,
        take: perPage,
      }),
      this.prisma.user.count({ where }),
    ]);
    const items = rows.map((row) => ({
      ...toCustomer(row),
      role: row.role,
      createdAt: row.createdAt.toISOString(),
      bookings: row._count.bookings,
    }));
    return { items, total, pageSize: perPage };
  }

  async isSuperAdmin(id: string): Promise<boolean> {
    return (await this.prisma.user.count({ where: { id, role: 'SUPER_ADMIN' } })) > 0;
  }

  async setRole(id: string, role: UserRole): Promise<boolean> {
    const { count } = await this.prisma.user.updateMany({ where: { id }, data: { role } });
    return count > 0;
  }
}
