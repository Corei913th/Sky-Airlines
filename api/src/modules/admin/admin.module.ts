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
import { BookingMapper } from '../bookings/infrastructure/persistence/prisma/mappers/booking.mapper';
import { SuperAdminService } from './application/services/super-admin.service';
import { TodoService } from './application/services/todo.service';
import { AdminBookingRepository } from './domain/repositories/admin-booking.repository';
import { AdminOverviewRepository } from './domain/repositories/admin-overview.repository';
import { AdminPaymentRepository } from './domain/repositories/admin-payment.repository';
import { AdminUserRepository } from './domain/repositories/admin-user.repository';
import { TodoRepository } from './domain/repositories/todo.repository';
import { PrismaAdminBookingRepository } from './infrastructure/persistence/prisma/prisma-admin-booking.repository';
import { PrismaAdminOverviewRepository } from './infrastructure/persistence/prisma/prisma-admin-overview.repository';
import { PrismaAdminPaymentRepository } from './infrastructure/persistence/prisma/prisma-admin-payment.repository';
import { PrismaAdminUserRepository } from './infrastructure/persistence/prisma/prisma-admin-user.repository';
import { PrismaTodoRepository } from './infrastructure/persistence/prisma/prisma-todo.repository';
import { AdminBookingsController } from './presentation/controllers/admin-bookings.controller';
import { AdminOverviewController } from './presentation/controllers/admin-overview.controller';
import { AdminTodoController } from './presentation/controllers/admin-todo.controller';
import { AdminPaymentsController } from './presentation/controllers/admin-payments.controller';
import { AdminUsersController } from './presentation/controllers/admin-users.controller';
import { AdminRefundsController } from './presentation/controllers/admin-refunds.controller';
import { ReportRepository } from './domain/repositories/report.repository';
import { PrismaReportRepository } from './infrastructure/persistence/prisma/prisma-report.repository';
import { AdminReportsController } from './presentation/controllers/admin-reports.controller';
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

@Module({
  imports: [BookingsModule, PaymentsModule, FlightsModule],
  controllers: [
    AdminAuditController,
    AdminBookingsController,
    AdminCancellationsController,
    AdminNotificationsController,
    AdminOverviewController,
    AdminPaymentsController,
    AdminRefundsController,
    AdminReportsController,
    AdminTodoController,
    AdminUsersController,
  ],
  providers: [
    BookingMapper,
    NotificationService,
    SendNotificationMailsJob,
    { provide: NotificationFeedRepository, useClass: PrismaNotificationFeedRepository },
    { provide: NotificationSettingRepository, useClass: PrismaNotificationSettingRepository },
    TodoService,
    { provide: AuditRepository, useClass: PrismaAuditRepository },
    { provide: ReportRepository, useClass: PrismaReportRepository },
    CancellationService,
    { provide: CancellationRepository, useClass: PrismaCancellationRepository },
    { provide: RefundRepository, useClass: PrismaRefundRepository },
    SuperAdminService,
    SendTodoAlertsJob,
    { provide: AdminBookingRepository, useClass: PrismaAdminBookingRepository },
    { provide: AdminOverviewRepository, useClass: PrismaAdminOverviewRepository },
    { provide: AdminPaymentRepository, useClass: PrismaAdminPaymentRepository },
    { provide: AdminUserRepository, useClass: PrismaAdminUserRepository },
    { provide: TodoRepository, useClass: PrismaTodoRepository },
  ],
})
export class AdminModule {}
