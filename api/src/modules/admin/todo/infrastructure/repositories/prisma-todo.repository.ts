import { Injectable } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { AuditAction, type HandleTodoDto, type TodoCase } from '@sky-airlines/contracts';
import { PrismaService } from '@/infrastructure/prisma/prisma.service';
import { TodoRepository } from '../../domain/todo.repository';

@Injectable()
export class PrismaTodoRepository implements TodoRepository {
  constructor(private readonly prisma: PrismaService) {}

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
