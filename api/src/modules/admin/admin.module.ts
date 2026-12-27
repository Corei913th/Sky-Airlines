import { Module } from '@nestjs/common';
import { BookingsModule } from '../bookings/bookings.module';
import { PaymentsModule } from '../payments/payments.module';
import { FlightsModule } from '../flights/flights.module';
import { CancellationService } from './application/services/cancellation.service';
import { CancellationRepository } from './domain/repositories/cancellation.repository';
import { RefundRepository } from './domain/repositories/refund.repository';
import { PrismaCancellationRepository } from './infrastructure/persistence/prisma/prisma-cancellation.repository';
import { PrismaRefundRepository } from './infrastructure/persistence/prisma/prisma-refund.repository';
import { AdminCancellationsController } from './presentation/controllers/admin-cancellations.controller';
import { TodoService } from './application/services/todo.service';
import { TodoRepository } from './domain/repositories/todo.repository';
import { PrismaTodoRepository } from './infrastructure/persistence/prisma/prisma-todo.repository';
import { AdminTodoController } from './presentation/controllers/admin-todo.controller';
import { AdminRefundsController } from './presentation/controllers/admin-refunds.controller';
import { AuditRepository } from './domain/repositories/audit.repository';
import { PrismaAuditRepository } from './infrastructure/persistence/prisma/prisma-audit.repository';
import { AdminAuditController } from './presentation/controllers/admin-audit.controller';
import { NotificationService } from './application/services/notification.service';
import { NotificationFeedRepository } from './domain/repositories/notification-feed.repository';
import { NotificationSettingRepository } from './domain/repositories/notification-setting.repository';
import { PrismaNotificationFeedRepository } from './infrastructure/persistence/prisma/prisma-notification-feed.repository';
import { PrismaNotificationSettingRepository } from './infrastructure/persistence/prisma/prisma-notification-setting.repository';
import { AdminNotificationsController } from './presentation/controllers/admin-notifications.controller';
import { SendNotificationMailsJob } from './presentation/jobs/send-notification-mails.job';
import { SendTodoAlertsJob } from './presentation/jobs/send-todo-alerts.job';
import { AdminBookingsModule } from './bookings/admin-bookings.module';
import { AdminCustomersModule } from './customers/admin-customers.module';
import { AdminOverviewModule } from './overview/admin-overview.module';
import { AdminPaymentsModule } from './payments/admin-payments.module';
import { ReportsModule } from './reports/reports.module';

@Module({
  imports: [
    BookingsModule,
    PaymentsModule,
    FlightsModule,
    ReportsModule,
    AdminPaymentsModule,
    AdminOverviewModule,
    AdminBookingsModule,
    AdminCustomersModule,
  ],
  controllers: [
    AdminAuditController,
    AdminCancellationsController,
    AdminNotificationsController,
    AdminRefundsController,
    AdminTodoController,
  ],
  providers: [
    NotificationService,
    SendNotificationMailsJob,
    { provide: NotificationFeedRepository, useClass: PrismaNotificationFeedRepository },
    { provide: NotificationSettingRepository, useClass: PrismaNotificationSettingRepository },
    TodoService,
    { provide: AuditRepository, useClass: PrismaAuditRepository },
    CancellationService,
    { provide: CancellationRepository, useClass: PrismaCancellationRepository },
    { provide: RefundRepository, useClass: PrismaRefundRepository },
    SendTodoAlertsJob,
    { provide: TodoRepository, useClass: PrismaTodoRepository },
  ],
})
export class AdminModule {}
