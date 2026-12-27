import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { AdminTodo, TodoCase } from '@sky-airlines/contracts';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { currencyDigits } from '@/modules/shared/money/currency-digits';
import {
  CUSTOMER_COLUMNS,
  type CustomerRow,
  customerOf,
} from '../../../infrastructure/persistence/prisma/mappers/admin-customer.mapper';
import { OpenTodosReader } from '../../application/queries/open-todos.reader';
import { type TodoRule, todoRules } from './todo-rules.sql';

interface Row extends CustomerRow {
  todoCase: TodoCase;
  since: Date;
  bookingId: string;
  bookingReference: string | null;
  customerTotalAmount: Prisma.Decimal;
  currency: string;
}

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

// Every case in one round trip: the six selects glued with UNION ALL, oldest first.
const openTodosSql = (now: number) => Prisma.sql`
  ${Prisma.join(todoRules(now).map(branch), ' UNION ALL ')}
  ORDER BY since`;

@Injectable()
export class PrismaOpenTodosReader implements OpenTodosReader {
  constructor(private readonly prisma: PrismaService) {}

  async read(): Promise<AdminTodo[]> {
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
}
