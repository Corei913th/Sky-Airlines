import { Module } from '@nestjs/common';
import { JournalReader } from './application/queries/journal.reader';
import { PrismaJournalReader } from './infrastructure/readers/prisma-journal.reader';
import { AdminAuditController } from './presentation/admin-audit.controller';

@Module({
  controllers: [AdminAuditController],
  providers: [{ provide: JournalReader, useClass: PrismaJournalReader }],
})
export class AdminJournalModule {}
