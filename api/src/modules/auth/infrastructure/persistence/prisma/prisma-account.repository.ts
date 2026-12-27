import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { AccountRepository } from '../../../domain/repositories/account.repository';

@Injectable()
export class PrismaAccountRepository implements AccountRepository {
  constructor(private readonly prisma: PrismaService) {}

  async isActive(userId: string): Promise<boolean> {
    return (await this.prisma.user.count({ where: { id: userId, deactivatedAt: null } })) > 0;
  }

  async getPasswordHash(userId: string): Promise<string | null> {
    // A deactivated account reads as having no password: it is refused like a wrong one.
    const credential = await this.prisma.passwordCredential.findFirst({
      where: { userId, user: { deactivatedAt: null } },
      select: { passwordHash: true },
    });
    return credential?.passwordHash ?? null;
  }

  async setPasswordHash(userId: string, passwordHash: string): Promise<void> {
    await this.prisma.passwordCredential.updateMany({ where: { userId }, data: { passwordHash } });
  }
}
