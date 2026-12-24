import { Module } from '@nestjs/common';
import { BookingsModule } from '../bookings/bookings.module';
import { PaymentsModule } from '../payments/payments.module';
import { BookingMapper } from '../bookings/infrastructure/persistence/prisma/mappers/booking.mapper';
import { TodoService } from './application/todo.service';
import { AdminBookingRepository } from './domain/admin-booking.repository';
import { AdminOverviewRepository } from './domain/admin-overview.repository';
import { AdminUserRepository } from './domain/admin-user.repository';
import { TodoRepository } from './domain/todo.repository';
import { PrismaAdminBookingRepository } from './infrastructure/persistence/prisma/prisma-admin-booking.repository';
import { PrismaAdminOverviewRepository } from './infrastructure/persistence/prisma/prisma-admin-overview.repository';
import { PrismaAdminUserRepository } from './infrastructure/persistence/prisma/prisma-admin-user.repository';
import { PrismaTodoRepository } from './infrastructure/persistence/prisma/prisma-todo.repository';
import { AdminBookingsController } from './presentation/controllers/admin-bookings.controller';
import { AdminOverviewController } from './presentation/controllers/admin-overview.controller';
import { AdminTodoController } from './presentation/controllers/admin-todo.controller';
import { AdminUsersController } from './presentation/controllers/admin-users.controller';

@Module({
  imports: [BookingsModule, PaymentsModule],
  controllers: [
    AdminBookingsController,
    AdminOverviewController,
    AdminTodoController,
    AdminUsersController,
  ],
  providers: [
    BookingMapper,
    TodoService,
    { provide: AdminBookingRepository, useClass: PrismaAdminBookingRepository },
    { provide: AdminOverviewRepository, useClass: PrismaAdminOverviewRepository },
    { provide: AdminUserRepository, useClass: PrismaAdminUserRepository },
    { provide: TodoRepository, useClass: PrismaTodoRepository },
  ],
})
export class AdminModule {}
