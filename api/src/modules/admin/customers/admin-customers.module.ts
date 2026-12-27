import { Module } from '@nestjs/common';
import { SetActiveHandler } from './application/commands/set-active.handler';
import { SetRoleHandler } from './application/commands/set-role.handler';
import { AccountDetailReader } from './application/queries/account-detail.reader';
import { AccountListReader } from './application/queries/account-list.reader';
import { SuperAdminService } from './application/services/super-admin.service';
import { AccountRepository } from './domain/account.repository';
import { PrismaAccountDetailReader } from './infrastructure/readers/prisma-account-detail.reader';
import { PrismaAccountListReader } from './infrastructure/readers/prisma-account-list.reader';
import { PrismaAccountRepository } from './infrastructure/repositories/prisma-account.repository';
import { AdminUsersController } from './presentation/admin-users.controller';

@Module({
  controllers: [AdminUsersController],
  providers: [
    SetActiveHandler,
    SetRoleHandler,
    SuperAdminService,
    { provide: AccountRepository, useClass: PrismaAccountRepository },
    { provide: AccountListReader, useClass: PrismaAccountListReader },
    { provide: AccountDetailReader, useClass: PrismaAccountDetailReader },
  ],
})
export class AdminCustomersModule {}
