import { Injectable } from '@nestjs/common';
import type { AdminTodo, HandleTodoDto } from '@sky-airlines/contracts';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { currencyDigits } from '@/modules/shared/money/currency-digits';
import { TodoRepository } from '../../../domain/repositories/todo.repository';
import { PaymentStatus, Prisma, UserRole } from '@prisma/client';
import { BookingStatus, TodoCase, AuditAction } from '@sky-airlines/contracts';
import { LIVE_ATTEMPT_STATUSES } from '../../../../payments/infrastructure/persistence/prisma/live-attempt';
import { ORDER_UNKNOWN_MS, UNCONFIRMED_MS } from './queries/case-delays';
import { CUSTOMER_COLUMNS, type CustomerRow, customerOf } from './mappers/admin-customer.mapper';

interface Row extends CustomerRow {
  todoCase: TodoCase;
  since: Date;
  bookingId: string;
  bookingReference: string | null;
  customerTotalAmount: Prisma.Decimal;
  currency: string;
}

// A payer has an hour to finish paying.
const STUCK_MS = 60 * 60_000;

const succeeded = Prisma.sql`${PaymentStatus.SUCCEEDED}::"PaymentStatus"`;
const status = (value: BookingStatus) => Prisma.sql`${value}::"BookingStatus"`;
const hasPayment = (condition: Prisma.Sql) =>
  Prisma.sql`EXISTS (SELECT 1 FROM "Payment" p WHERE p."bookingId" = b.id AND ${condition})`;
// Money still held: once a refund is recorded the case is dealt with.
const PAID = hasPayment(
  Prisma.sql`p.status = ${succeeded} AND p."amountRefunded" < p."amountPaid"`,
);

// An order case dates from the booking's last change, a money case from the payment.
const CHANGED = Prisma.sql`b."updatedAt"`;
// When the money came in.
const PAID_AT = Prisma.sql`COALESCE(
  (SELECT min(p."completedAt") FROM "Payment" p WHERE p."bookingId" = b.id), b."updatedAt")`;
// When the payer last tried.
const LAST_ATTEMPT = Prisma.sql`COALESCE(
  (SELECT max(a."createdAt") FROM "PaymentAttempt" a JOIN "Payment" p ON p.id = a."paymentId"
   WHERE p."bookingId" = b.id), b."createdAt")`;

interface TodoRule {
  case: TodoCase;
  where: Prisma.Sql;
  since: Prisma.Sql;
}

/** What puts a booking in each case, as conditions on `"Booking" b`. */
const todoRules = (now: number): TodoRule[] => [
  {
    case: TodoCase.PAID_ORDER_FAILED,
    where: Prisma.sql`b.status = ${status(BookingStatus.FAILED)} AND ${PAID}`,
    since: CHANGED,
  },
  {
    case: TodoCase.PAID_BOOKING_CLOSED,
    where: Prisma.sql`b.status IN (${status(BookingStatus.CANCELLED)}, ${status(BookingStatus.EXPIRED)})
                      AND ${PAID}`,
    since: PAID_AT,
  },
  {
    case: TodoCase.PAID_TWICE,
    where: hasPayment(Prisma.sql`(SELECT count(*) FROM "PaymentAttempt" a
      WHERE a."paymentId" = p.id AND a.status::text = ${PaymentStatus.SUCCEEDED}) > 1`),
    since: PAID_AT,
  },
  {
    case: TodoCase.ORDER_UNKNOWN,
    where: Prisma.sql`b.status = ${status(BookingStatus.CONFIRMING)}
                      AND b."updatedAt" < ${new Date(now - ORDER_UNKNOWN_MS)}`,
    since: CHANGED,
  },
  {
    case: TodoCase.PAID_NOT_CONFIRMED,
    where: Prisma.sql`b.status = ${status(BookingStatus.PENDING)} AND ${hasPayment(
      Prisma.sql`p.status = ${succeeded} AND p."completedAt" < ${new Date(now - UNCONFIRMED_MS)}`,
    )}`,
    since: PAID_AT,
  },
  {
    case: TodoCase.PAYMENT_STUCK,
    where: Prisma.sql`b.status <> ${status(BookingStatus.CONFIRMED)} AND ${hasPayment(
      Prisma.sql`p.status <> ${succeeded} AND EXISTS (
        SELECT 1 FROM "PaymentAttempt" a WHERE a."paymentId" = p.id
          AND a.status::text IN (${Prisma.join(LIVE_ATTEMPT_STATUSES)})
          AND a."createdAt" < ${new Date(now - STUCK_MS)})`,
    )}`,
    since: LAST_ATTEMPT,
  },
];

const PER_CASE = 100;

// One case: the bookings that are in it and that no one has noted yet.
const branch = (rule: TodoRule) => Prisma.sql`
  (SELECT ${rule.case} AS "todoCase", ${rule.since} AS since, b.id AS "bookingId",
          b."bookingReference", b."customerTotalAmount", b.currency, ${CUSTOMER_COLUMNS}
   FROM "Booking" b
   JOIN "User" u ON u.id = b."userId"
   WHERE ${rule.where}
     AND NOT EXISTS (SELECT 1 FROM "BookingNote" n
                     WHERE n."bookingId" = b.id AND n."todoCase" = ${rule.case})
   ORDER BY b."createdAt"
   LIMIT ${PER_CASE})`;

/** Every open case in one query, oldest first. */
// Every case in one round trip: the six selects glued with UNION ALL, oldest first.
const openTodosSql = (now: number) => Prisma.sql`
  ${Prisma.join(todoRules(now).map(branch), ' UNION ALL ')}
  ORDER BY since`;

@Injectable()
export class PrismaTodoRepository implements TodoRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findOpen(): Promise<AdminTodo[]> {
    const rows = await this.prisma.$queryRaw<Row[]>(openTodosSql(Date.now()));
    return rows.map((row) => ({
      bookingId: row.bookingId,
      case: row.todoCase,
      reference: row.bookingReference,
      customer: customerOf(row),
      total: {
        amount: row.customerTotalAmount.toFixed(currencyDigits(row.currency)),
        currency: row.currency,
      },
      since: row.since.toISOString(),
    }));
  }

  async close(bookingId: string, authorId: string, dto: HandleTodoDto): Promise<void> {
    await this.prisma.$transaction(async (db) => {
      const { count } = await db.bookingNote.createMany({
        data: [{ bookingId, authorId, todoCase: dto.case, note: dto.note }],
        skipDuplicates: true,
      });
      if (count === 0) return;
      await db.auditEntry.create({
        data: { action: AuditAction.CASE_HANDLED, authorId, bookingId, detail: dto.case },
      });
    });
  }

  async alertRecipients(): Promise<string[]> {
    const admins = await this.prisma.user.findMany({
      where: { role: { in: [UserRole.ADMIN, UserRole.SUPER_ADMIN] } },
      select: { email: true },
    });
    return admins.map((admin) => admin.email);
  }

  async alertSent(bookingId: string, todoCase: TodoCase): Promise<boolean> {
    return (await this.prisma.bookingAlert.count({ where: { bookingId, todoCase } })) > 0;
  }

  async recordAlert(bookingId: string, todoCase: TodoCase): Promise<void> {
    await this.prisma.bookingAlert.createMany({
      data: [{ bookingId, todoCase }],
      skipDuplicates: true,
    });
  }
}
