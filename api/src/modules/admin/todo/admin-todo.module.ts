import { Module } from '@nestjs/common';
import { BookingsModule } from '../../bookings/bookings.module';
import { PaymentsModule } from '../../payments/payments.module';
import { AdminBookingsModule } from '../bookings/admin-bookings.module';
import { HandleTodoHandler } from './application/commands/handle-todo.handler';
import { RecheckBookingHandler } from './application/commands/recheck-booking.handler';
import { OpenTodosReader } from './application/queries/open-todos.reader';
import { TodoRepository } from './domain/todo.repository';
import { PrismaOpenTodosReader } from './infrastructure/readers/prisma-open-todos.reader';
import { PrismaTodoRepository } from './infrastructure/repositories/prisma-todo.repository';
import { AdminTodoController } from './presentation/admin-todo.controller';
import { SendTodoAlertsJob } from './presentation/jobs/send-todo-alerts.job';

@Module({
  imports: [BookingsModule, PaymentsModule, AdminBookingsModule],
  controllers: [AdminTodoController],
  providers: [
    RecheckBookingHandler,
    HandleTodoHandler,
    SendTodoAlertsJob,
    { provide: OpenTodosReader, useClass: PrismaOpenTodosReader },
    { provide: TodoRepository, useClass: PrismaTodoRepository },
  ],
  // The overview counts the open cases and the notifications list them.
  exports: [OpenTodosReader],
})
export class AdminTodoModule {}
