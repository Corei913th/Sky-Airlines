import { Injectable } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import type { NotificationChoices } from '@sky-airlines/contracts';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import {
  type MailSubscriber,
  NotificationSettingRepository,
  type NotificationSettings,
} from '../../../domain/repositories/notification-setting.repository';

@Injectable()
export class PrismaNotificationSettingRepository implements NotificationSettingRepository {
  constructor(private readonly prisma: PrismaService) {}

  async of(userId: string): Promise<NotificationSettings> {
    const row = await this.prisma.notificationSetting.findUnique({ where: { userId } });
    return {
      seenAt: row?.seenAt ?? null,
      hidden: (row?.hidden ?? []) as NotificationSettings['hidden'],
      emailed: (row?.emailed ?? []) as NotificationSettings['emailed'],
    };
  }

  async markSeen(userId: string): Promise<void> {
    const data = { seenAt: new Date() };
    await this.prisma.notificationSetting.upsert({
      where: { userId },
      create: { userId, ...data },
      update: data,
    });
  }

  async choose(userId: string, choices: NotificationChoices): Promise<void> {
    const data = { ...choices, mailedAt: new Date() };
    await this.prisma.notificationSetting.upsert({
      where: { userId },
      create: { userId, ...data },
      update: data,
    });
  }

  async subscribers(): Promise<MailSubscriber[]> {
    const rows = await this.prisma.notificationSetting.findMany({
      where: {
        emailed: { isEmpty: false },
        // A demoted or closed account is no longer told anything.
        user: { role: { in: [UserRole.ADMIN, UserRole.SUPER_ADMIN] }, deactivatedAt: null },
      },
      include: { user: { select: { email: true } } },
    });
    return rows.map(({ userId, emailed, mailedAt, user }) => ({
      userId,
      emailed,
      email: user.email,
      since: mailedAt ?? new Date(),
    }));
  }

  async recordMailed(userId: string, until: Date): Promise<void> {
    await this.prisma.notificationSetting.update({ where: { userId }, data: { mailedAt: until } });
  }
}
