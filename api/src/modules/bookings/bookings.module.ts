import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { ENV } from '@/config/env';
import { FlightsModule } from '../flights/flights.module';
import { PassengersModule } from '../passengers/passengers.module';
import { BookingConfirmationService } from './application/booking-confirmation.service';
import { BookingReminderService } from './application/booking-reminder.service';
import { BookingOfferService } from './application/booking-offer.service';
import { BookingService } from './application/booking.service';
import { OrderRecoveryService } from './application/order-recovery.service';
import { FlightOrderMapper } from './application/mappers/flight-order.mapper';
import { NewBookingMapper } from './application/mappers/new-booking.mapper';
import { TicketPdfService } from './application/ticket-pdf.service';
import { BookingRepository } from './domain/booking.repository';
import { TicketPdfGenerator } from './domain/ticket-pdf-generator';
import { PuppeteerTicketPdfGenerator } from './infrastructure/pdf/puppeteer-ticket-pdf.generator';
import { BookingMapper } from './infrastructure/persistence/prisma/mappers/booking.mapper';
import { BookingRowsMapper } from './infrastructure/persistence/prisma/mappers/booking-rows.mapper';
import { PrismaBookingRepository } from './infrastructure/persistence/prisma/prisma-booking.repository';
import { BookingsController } from './presentation/controllers/bookings.controller';
import { ExpirePendingBookingsJob } from './presentation/jobs/expire-pending-bookings.job';
import { RecoverOrdersJob } from './presentation/jobs/recover-orders.job';
import { SendFlightRemindersJob } from './presentation/jobs/send-flight-reminders.job';
import { SendBookingConfirmationMailListener } from './presentation/listeners/send-booking-confirmation-mail.listener';

@Module({
  imports: [
    FlightsModule,
    PassengersModule,
    ThrottlerModule.forRoot([{ ttl: ENV.THROTTLE_TTL, limit: ENV.THROTTLE_LIMIT }]),
  ],
  controllers: [BookingsController],
  exports: [BookingService, BookingConfirmationService, OrderRecoveryService, TicketPdfService],
  providers: [
    BookingMapper,
    BookingRowsMapper,
    NewBookingMapper,
    FlightOrderMapper,
    BookingOfferService,
    BookingService,
    TicketPdfService,
    BookingConfirmationService,
    BookingReminderService,
    OrderRecoveryService,
    RecoverOrdersJob,
    ExpirePendingBookingsJob,
    SendFlightRemindersJob,
    SendBookingConfirmationMailListener,
    { provide: BookingRepository, useClass: PrismaBookingRepository },
    { provide: TicketPdfGenerator, useClass: PuppeteerTicketPdfGenerator },
  ],
})
export class BookingsModule {}
