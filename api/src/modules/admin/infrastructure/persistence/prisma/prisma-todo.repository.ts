import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import {
  type AdminTodo,
  type HandleTodoDto,
  PaymentAttemptStatus,
  TodoCase,
} from '@sky-airlines/contracts';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { currencyDigits } from '@/modules/shared/money/currency-digits';
import { TodoRepository } from '../../../domain/repositories/todo.repository';
import { CUSTOMER, toCustomer } from './mappers/admin-customer.mapper';
import { todoRules } from './queries/todo-rules';

const INCLUDE = {
  user: CUSTOMER,
  payments: {
    include: { attempts: { select: { createdAt: true }, orderBy: { createdAt: 'asc' } } },
  },
} satisfies Prisma.BookingInclude;

type Row = Prisma.BookingGetPayload<{ include: typeof INCLUDE }>;

@Injectable()
export class PrismaTodoRepository implements TodoRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findOpen(): Promise<AdminTodo[]> {
    const twice = await this.prisma.paymentAttempt.groupBy({
      by: ['paymentId'],
      where: { status: PaymentAttemptStatus.SUCCEEDED },
      having: { paymentId: { _count: { gt: 1 } } },
    });
    const rules = todoRules(
      Date.now(),
      twice.map((t) => t.paymentId),
    );
    const found = await Promise.all(
      rules.map(async (rule) => {
        const rows = await this.prisma.booking.findMany({
          where: { AND: [rule.where, { notes: { none: { todoCase: rule.case } } }] },
          include: INCLUDE,
          orderBy: { createdAt: 'asc' },
          take: 100,
        });
        return rows.map((row) => this.toTodo(row, rule.case));
      }),
    );
    return found.flat().sort((a, b) => a.since.localeCompare(b.since));
  }

  async close(bookingId: string, authorId: string, dto: HandleTodoDto): Promise<void> {
    await this.prisma.bookingNote.createMany({
      data: [{ bookingId, authorId, todoCase: dto.case, note: dto.note }],
      skipDuplicates: true,
    });
  }

  private toTodo(row: Row, todoCase: TodoCase): AdminTodo {
    return {
      bookingId: row.id,
      case: todoCase,
      reference: row.bookingReference,
      customer: toCustomer(row.user),
      total: {
        amount: row.customerTotalAmount.toFixed(currencyDigits(row.currency)),
        currency: row.currency,
      },
      since: sinceOf(row, todoCase).toISOString(),
    };
  }
}

// An order case dates from the booking's last change, a money case from the payment.
function sinceOf(row: Row, todoCase: TodoCase): Date {
  const paidAt = row.payments.find((p) => p.completedAt)?.completedAt;
  if (todoCase === TodoCase.ORDER_UNKNOWN || todoCase === TodoCase.PAID_ORDER_FAILED)
    return row.updatedAt;
  if (todoCase === TodoCase.PAYMENT_STUCK) {
    const attempts = row.payments.flatMap((p) => p.attempts);
    return attempts[attempts.length - 1]?.createdAt ?? row.createdAt;
  }
  return paidAt ?? row.updatedAt;
}
