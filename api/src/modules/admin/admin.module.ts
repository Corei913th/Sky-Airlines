import { Module } from '@nestjs/common';
import { BookingsModule } from '../bookings/bookings.module';
import { PaymentsModule } from '../payments/payments.module';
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
import { SendTodoAlertsJob } from './presentation/jobs/send-todo-alerts.job';

@Module({
  imports: [BookingsModule, PaymentsModule],
  controllers: [
    AdminBookingsController,
    AdminOverviewController,
    AdminPaymentsController,
    AdminTodoController,
    AdminUsersController,
  ],
  providers: [
    BookingMapper,
    TodoService,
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
