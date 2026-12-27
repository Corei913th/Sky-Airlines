import { Module } from '@nestjs/common';
import { FlightsModule } from '../../flights/flights.module';
import { ConfirmCancellationHandler } from './application/commands/confirm-cancellation.handler';
import { QuoteCancellationHandler } from './application/commands/quote-cancellation.handler';
import { RecordRefundHandler } from './application/commands/record-refund.handler';
import { BookingMoneyReader } from './application/queries/booking-money.reader';
import { CancellationReader } from './application/queries/cancellation.reader';
import { RefundListReader } from './application/queries/refund-list.reader';
import { CancellationRepository } from './domain/cancellation.repository';
import { RefundRepository } from './domain/refund.repository';
import { PrismaBookingMoneyReader } from './infrastructure/readers/prisma-booking-money.reader';
import { PrismaCancellationReader } from './infrastructure/readers/prisma-cancellation.reader';
import { PrismaRefundListReader } from './infrastructure/readers/prisma-refund-list.reader';
import { PrismaCancellationRepository } from './infrastructure/repositories/prisma-cancellation.repository';
import { PrismaRefundRepository } from './infrastructure/repositories/prisma-refund.repository';
import { AdminCancellationsController } from './presentation/admin-cancellations.controller';
import { AdminRefundsController } from './presentation/admin-refunds.controller';

@Module({
  imports: [FlightsModule],
  controllers: [AdminCancellationsController, AdminRefundsController],
  providers: [
    QuoteCancellationHandler,
    ConfirmCancellationHandler,
    RecordRefundHandler,
    { provide: RefundListReader, useClass: PrismaRefundListReader },
    { provide: BookingMoneyReader, useClass: PrismaBookingMoneyReader },
    { provide: CancellationReader, useClass: PrismaCancellationReader },
    { provide: CancellationRepository, useClass: PrismaCancellationRepository },
    { provide: RefundRepository, useClass: PrismaRefundRepository },
  ],
})
export class AdminRefundsModule {}
