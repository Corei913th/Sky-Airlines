import { Module } from '@nestjs/common';
import { TodoRepository } from '../domain/repositories/todo.repository';
import { PrismaTodoRepository } from '../infrastructure/persistence/prisma/prisma-todo.repository';
import { OverviewReader } from './application/queries/overview.reader';
import { TotalsReader } from './application/queries/totals.reader';
import { PrismaOverviewReader } from './infrastructure/readers/prisma-overview.reader';
import { PrismaTotalsReader } from './infrastructure/readers/prisma-totals.reader';
import { AdminOverviewController } from './presentation/admin-overview.controller';

@Module({
  controllers: [AdminOverviewController],
  providers: [
    { provide: OverviewReader, useClass: PrismaOverviewReader },
    { provide: TotalsReader, useClass: PrismaTotalsReader },
    { provide: TodoRepository, useClass: PrismaTodoRepository },
  ],
})
export class AdminOverviewModule {}
