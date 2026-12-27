import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { ENV } from '@/config/env';
import { PaymentProviderName } from '@/config/payment-provider';
import { MercyPayClient } from './infrastructure/mercypay/mercypay.client';
import { MercyPayGateway } from './infrastructure/mercypay/mercypay.gateway';
import { MercyPayWebhookController } from './presentation/controllers/mercypay-webhook.controller';
import { UsersModule } from '../users/users.module';
import { BookingsModule } from '../bookings/bookings.module';
import { PaymentAbandonService } from './application/payment-abandon.service';
import { PaidBookingService } from './application/paid-booking.service';
import { PaymentEventService } from './application/payment-event.service';
import { PaymentReconciliationService } from './application/payment-reconciliation.service';
import { PaymentVerificationService } from './application/payment-verification.service';
import { PaymentWebhookService } from './application/payment-webhook.service';
import { PaymentService } from './application/payment.service';
import { PaymentGateway } from './domain/payment-gateway';
import { PaymentSettlementRepository } from './domain/payment-settlement.repository';
import { PaymentRepository } from './domain/payment.repository';
import { NotchPayGateway } from './infrastructure/notchpay/notchpay.gateway';
import { PrismaPaymentSettlementRepository } from './infrastructure/persistence/prisma/prisma-payment-settlement.repository';
import { PrismaPaymentRepository } from './infrastructure/persistence/prisma/prisma-payment.repository';
import { NotchPayWebhookController } from './presentation/controllers/notchpay-webhook.controller';
import { PaymentsController } from './presentation/controllers/payments.controller';
import { ConfirmPaidBookingsJob } from './presentation/jobs/confirm-paid-bookings.job';
import { ReconcilePaymentsJob } from './presentation/jobs/reconcile-payments.job';
import { ConfirmPaidBookingListener } from './presentation/listeners/confirm-paid-booking.listener';

const GATEWAYS = {
  [PaymentProviderName.NOTCHPAY]: NotchPayGateway,
  [PaymentProviderName.MERCYPAY]: MercyPayGateway,
};

@Module({
  imports: [
    BookingsModule,
    UsersModule,
    ThrottlerModule.forRoot([{ ttl: ENV.THROTTLE_TTL, limit: ENV.THROTTLE_LIMIT }]),
  ],
  controllers: [PaymentsController, NotchPayWebhookController, MercyPayWebhookController],
  exports: [PaymentVerificationService],
  providers: [
    PaymentService,
    PaymentAbandonService,
    PaymentEventService,
    PaymentWebhookService,
    PaymentReconciliationService,
    PaymentVerificationService,
    PaidBookingService,
    ConfirmPaidBookingListener,
    ConfirmPaidBookingsJob,
    ReconcilePaymentsJob,
    MercyPayClient,
    { provide: PaymentGateway, useClass: GATEWAYS[ENV.PAYMENT_PROVIDER] },
    { provide: PaymentRepository, useClass: PrismaPaymentRepository },
    { provide: PaymentSettlementRepository, useClass: PrismaPaymentSettlementRepository },
  ],
})
export class PaymentsModule {}
