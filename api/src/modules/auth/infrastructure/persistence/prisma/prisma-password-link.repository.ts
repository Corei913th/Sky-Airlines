import { Injectable } from '@nestjs/common';
import { AuthTokenType, UserRole } from '@prisma/client';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { PasswordLinkRepository } from '../../../domain/repositories/password-link.repository';

const UNVERIFIED_ACCOUNT_TTL_MS = 30 * 24 * 60 * 60 * 1000;

@Injectable()
export class PrismaPasswordLinkRepository implements PasswordLinkRepository {
  constructor(private readonly prisma: PrismaService) {}

  // The user is created when unknown, so the answer never depends on whether the address had an account.
  issue(
    email: string,
    names: { firstName?: string; lastName?: string },
    tokenHash: string,
    expiresAt: Date,
    maxPending: number,
  ): Promise<boolean> {
    return this.prisma.$transaction(async (tx) => {
      await tx.user.createMany({ data: [{ email, ...names }], skipDuplicates: true });
      // A real write locks the row: concurrent requests for one address are counted one after the other.
      const { id, role, deactivatedAt } = await tx.user.update({
        where: { email },
        data: { updatedAt: new Date() },
        select: { id: true, role: true, deactivatedAt: true },
      });
      // The super admin's password lives in the server's configuration only.
      if (role === UserRole.SUPER_ADMIN || deactivatedAt) return false;
      const pending = await tx.authToken.count({
        where: {
          userId: id,
          type: AuthTokenType.PASSWORD_RESET,
          usedAt: null,
          expiresAt: { gt: new Date() },
        },
      });
      if (pending >= maxPending) return false;

      await tx.authToken.create({
        data: { userId: id, token: tokenHash, type: AuthTokenType.PASSWORD_RESET, expiresAt },
      });
      return true;
    });
  }

  complete(tokenHash: string, passwordHash: string): Promise<boolean> {
    return this.prisma.$transaction(async (tx) => {
      // Checks and consumes the link in one statement: of two concurrent uses, only one wins.
      const { count } = await tx.authToken.updateMany({
        where: {
          token: tokenHash,
          type: AuthTokenType.PASSWORD_RESET,
          usedAt: null,
          expiresAt: { gt: new Date() },
        },
        data: { usedAt: new Date() },
      });
      if (count === 0) return false;

      const { userId } = await tx.authToken.findUniqueOrThrow({ where: { token: tokenHash } });
      if (!userId) throw new Error('Password link without a user');

      // Links still in someone's mailbox must not survive the password change.
      await tx.authToken.updateMany({
        where: { userId, type: AuthTokenType.PASSWORD_RESET, usedAt: null },
        data: { usedAt: new Date() },
      });

      await tx.passwordCredential.upsert({
        where: { userId },
        create: { userId, passwordHash },
        update: { passwordHash },
      });
      await tx.user.update({ where: { id: userId }, data: { emailVerified: true } });
      await tx.userSession.updateMany({ where: { userId }, data: { isRevoked: true } });
      return true;
    });
  }

  async purge(): Promise<void> {
    const now = new Date();
    // Tokens first: an account that still has a link is never purged.
    await this.prisma.$transaction([
      this.prisma.authToken.deleteMany({ where: { expiresAt: { lt: now } } }),
      this.prisma.user.deleteMany({
        where: {
          role: UserRole.CLIENT,
          emailVerified: false,
          // A closed account is kept, or its address could open a new one.
          deactivatedAt: null,
          createdAt: { lt: new Date(now.getTime() - UNVERIFIED_ACCOUNT_TTL_MS) },
          passwordCredential: null,
          accounts: { none: {} },
          tokens: { none: {} },
        },
      }),
    ]);
  }
}
