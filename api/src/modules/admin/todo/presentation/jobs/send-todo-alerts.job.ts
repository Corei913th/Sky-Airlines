import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { type AdminTodo, TodoCase } from '@sky-airlines/contracts';
import { LoggerService } from '@/infrastructure/logger/logger';
import { AbstractMailService } from '@/infrastructure/mail/abstracts/mail-service';
import { OpenTodosReader } from '../../application/queries/open-todos.reader';
import { TodoRepository } from '../../domain/todo.repository';
import { buildTodoAlertMail } from './todo-alert-mail';

@Injectable()
export class SendTodoAlertsJob {
  constructor(
    private readonly openTodos: OpenTodosReader,
    private readonly todos: TodoRepository,
    private readonly mail: AbstractMailService,
    private readonly logger: LoggerService,
  ) {}

  // Never two runs at once: a case is only recorded after its mail left.
  @Cron(CronExpression.EVERY_5_MINUTES, { waitForCompletion: true })
  async send(): Promise<void> {
    const to = (await this.todos.alertRecipients()).join(', ');
    if (!to) return;

    for (const todo of await this.openTodos.read()) {
      // A payer who never confirmed cost nobody anything: it stays on the screen only.
      if (todo.case === TodoCase.PAYMENT_STUCK) continue;
      if (await this.todos.alertSent(todo.bookingId, todo.case)) continue;
      // One refused mail must not hide the cases after it.
      await this.deliver(to, todo).catch((error: Error) =>
        this.logger.error(`Alert not sent for booking ${todo.bookingId}`, error.stack),
      );
    }
  }

  // Recorded after sending: a crash in between repeats a mail instead of losing it.
  private async deliver(to: string, todo: AdminTodo): Promise<void> {
    await this.mail.sendMail({ to, ...buildTodoAlertMail(todo) });
    // The mail service returns without sending when its provider is down.
    if (this.mail.isAvailable()) await this.todos.recordAlert(todo.bookingId, todo.case);
  }
}
