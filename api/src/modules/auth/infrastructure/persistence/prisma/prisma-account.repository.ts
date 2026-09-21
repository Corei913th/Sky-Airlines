import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import type { User } from '@/modules/users/domain/entities/user.entity';
import { AccountRepository } from '../../../domain/repositories/account.repository';

@Injectable()
export class PrismaAccountRepository implements AccountRepository {
  constructor(private readonly prisma: PrismaService) {}

  async getPasswordHash(userId: string): Promise<string | null> {
    const credential = await this.prisma.passwordCredential.findUnique({
      where: { userId },
      select: { passwordHash: true },
    });
    return credential?.passwordHash ?? null;
  }

  createWithPassword(user: User, passwordHash: string): Promise<boolean> {
    return this.prisma.$transaction(async (tx) => {
      // INSERT ... ON CONFLICT DO NOTHING: atomic, and a taken email is a result, not an error.
      const { count } = await tx.user.createMany({
        data: [
          {
            id: user.id,
            email: user.email,
            emailVerified: user.emailVerified,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
          },
        ],
        skipDuplicates: true,
      });
      if (count === 0) return false;

      await tx.passwordCredential.create({ data: { userId: user.id, passwordHash } });
      return true;
    });
  }
}
