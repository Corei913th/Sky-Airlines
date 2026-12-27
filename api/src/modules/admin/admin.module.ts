import { Module } from '@nestjs/common';
import { AdminBookingsModule } from './bookings/admin-bookings.module';
import { AdminCustomersModule } from './customers/admin-customers.module';
import { AdminJournalModule } from './journal/admin-journal.module';
import { AdminNotificationsModule } from './notifications/admin-notifications.module';
import { AdminOverviewModule } from './overview/admin-overview.module';
import { AdminPaymentsModule } from './payments/admin-payments.module';
import { AdminRefundsModule } from './refunds/admin-refunds.module';
import { AdminTodoModule } from './todo/admin-todo.module';
import { ReportsModule } from './reports/reports.module';

@Module({
  imports: [
    AdminBookingsModule,
    AdminCustomersModule,
    AdminJournalModule,
    AdminNotificationsModule,
    AdminOverviewModule,
    AdminPaymentsModule,
    AdminRefundsModule,
    AdminTodoModule,
    ReportsModule,
  ],
})
export class AdminModule {}
