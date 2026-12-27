import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import type { NewSession, Session } from '../../../domain/entities/session.entity';
import { SessionRepository } from '../../../domain/repositories/session.repository';

@Injectable()
export class PrismaSessionRepository implements SessionRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create({ tokenHash, ...data }: NewSession): Promise<void> {
    await this.prisma.userSession.create({ data: { ...data, sessionToken: tokenHash } });
  }

  findByTokenHash(tokenHash: string): Promise<Session | null> {
    // A sign-in that overlapped a deactivation leaves a session behind: it must not be renewed.
    return this.prisma.userSession.findFirst({
      where: { sessionToken: tokenHash, user: { deactivatedAt: null } },
    });
  }

  async rotate(id: string, usedHash: string, tokenHash: string, expiresAt: Date): Promise<boolean> {
    // The old hash in the condition: of simultaneous uses of one token, only one writes.
    const { count } = await this.prisma.userSession.updateMany({
      where: { id, sessionToken: usedHash, isRevoked: false },
      data: { sessionToken: tokenHash, expiresAt, lastActiveAt: new Date() },
    });
    return count > 0;
  }

  async revokeOthers(userId: string, keepTokenHash: string | undefined): Promise<void> {
    await this.prisma.userSession.updateMany({
      where: { userId, sessionToken: { not: keepTokenHash } },
      data: { isRevoked: true },
    });
  }

  async revoke(tokenHash: string): Promise<void> {
    await this.prisma.userSession.updateMany({
      where: { sessionToken: tokenHash },
      data: { isRevoked: true },
    });
  }
}
