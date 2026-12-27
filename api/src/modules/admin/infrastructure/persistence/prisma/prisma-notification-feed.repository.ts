import { Injectable } from '@nestjs/common';
import { PaymentStatus, Prisma, RefundStatus } from '@prisma/client';
import { type AdminNotification, NotificationType } from '@sky-airlines/contracts';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { NotificationFeedRepository } from '../../../domain/repositories/notification-feed.repository';
import { type NotificationRow, toNotification } from './mappers/notification.mapper';

const LIMIT = 200;

// Money received, tickets cancelled and money given back after `since`, newest first.
const feedSql = (since: Date) => Prisma.sql`
  SELECT feed.*, b."bookingReference" AS reference, u.email
  FROM (
    SELECT ${NotificationType.PAID} AS type, p."completedAt" AS at, p."bookingId",
           p."amountPaid" AS amount, p.currency
    FROM "Payment" p
    WHERE p.status::text = ${PaymentStatus.SUCCEEDED} AND p."completedAt" > ${since}
    UNION ALL
    SELECT ${NotificationType.CANCELLED}, c."cancelledAt", c.id, NULL, c.currency
    FROM "Booking" c
    WHERE c."cancelledAt" > ${since} AND c."confirmedAt" IS NOT NULL
    UNION ALL
    SELECT ${NotificationType.REFUNDED}, r."completedAt", p."bookingId", r.amount, r.currency
    FROM "Refund" r JOIN "Payment" p ON p.id = r."paymentId"
    WHERE r.status::text = ${RefundStatus.SUCCEEDED} AND r."completedAt" > ${since}
  ) feed
  JOIN "Booking" b ON b.id = feed."bookingId"
  JOIN "User" u ON u.id = b."userId"
  ORDER BY feed.at DESC
  LIMIT ${LIMIT}`;

@Injectable()
export class PrismaNotificationFeedRepository implements NotificationFeedRepository {
  constructor(private readonly prisma: PrismaService) {}

  async since(since: Date): Promise<AdminNotification[]> {
    const rows = await this.prisma.$queryRaw<NotificationRow[]>(feedSql(since));
    return rows.map(toNotification);
  }
}
