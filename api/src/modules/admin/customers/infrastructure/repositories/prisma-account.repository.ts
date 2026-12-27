import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { AuditAction, UserRole } from '@sky-airlines/contracts';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { AccountRepository } from '../../domain/account.repository';

async function signOutAndSetRole(
  db: Prisma.TransactionClient,
  where: Prisma.UserWhereInput,
  role: UserRole,
) {
  await db.userSession.updateMany({ where: { user: where }, data: { isRevoked: true } });
  await db.user.updateMany({ where, data: { role } });
}

@Injectable()
export class PrismaAccountRepository implements AccountRepository {
  constructor(private readonly prisma: PrismaService) {}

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
