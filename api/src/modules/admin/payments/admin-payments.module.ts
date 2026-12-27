import { Module } from '@nestjs/common';
import { PaymentDetailReader } from './application/queries/payment-detail.reader';
import { PaymentListReader } from './application/queries/payment-list.reader';
import { PrismaPaymentDetailReader } from './infrastructure/readers/prisma-payment-detail.reader';
import { PrismaPaymentListReader } from './infrastructure/readers/prisma-payment-list.reader';
import { AdminPaymentsController } from './presentation/admin-payments.controller';

@Module({
  controllers: [AdminPaymentsController],
  providers: [
    { provide: PaymentListReader, useClass: PrismaPaymentListReader },
    { provide: PaymentDetailReader, useClass: PrismaPaymentDetailReader },
  ],
})
export class AdminPaymentsModule {}
