import { Injectable } from '@nestjs/common';
import { AuthTokenType } from '@prisma/client';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { PasswordLinkRepository } from '../../../domain/repositories/password-link.repository';

@Injectable()
export class PrismaPasswordLinkRepository implements PasswordLinkRepository {
  constructor(private readonly prisma: PrismaService) {}

  // One commit with a write in both cases (new or existing user), so timing does not reveal which.
  issue(
    email: string,
    names: { firstName?: string; lastName?: string },
    tokenHash: string,
    expiresAt: Date,
  ): Promise<void> {
    return this.prisma.$transaction(async (tx) => {
      await tx.user.createMany({ data: [{ email, ...names }], skipDuplicates: true });
      const { id } = await tx.user.findUniqueOrThrow({ where: { email }, select: { id: true } });
      await tx.authToken.create({
        data: { userId: id, token: tokenHash, type: AuthTokenType.PASSWORD_RESET, expiresAt },
      });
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
}
