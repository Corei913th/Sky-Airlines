import { Module } from '@nestjs/common';
import { AdminTodoModule } from '../todo/admin-todo.module';
import { OverviewReader } from './application/queries/overview.reader';
import { TotalsReader } from './application/queries/totals.reader';
import { PrismaOverviewReader } from './infrastructure/readers/prisma-overview.reader';
import { PrismaTotalsReader } from './infrastructure/readers/prisma-totals.reader';
import { AdminOverviewController } from './presentation/admin-overview.controller';

@Module({
  imports: [AdminTodoModule],
  controllers: [AdminOverviewController],
  providers: [
    { provide: OverviewReader, useClass: PrismaOverviewReader },
    { provide: TotalsReader, useClass: PrismaTotalsReader },
  ],
})
export class AdminOverviewModule {}
