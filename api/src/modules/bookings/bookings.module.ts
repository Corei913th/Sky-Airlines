import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { ENV } from '@/config/env';
import { FlightsModule } from '../flights/flights.module';
import { PassengersModule } from '../passengers/passengers.module';
import { BookingConfirmationService } from './application/booking-confirmation.service';
import { BookingService } from './application/booking.service';
import { FlightOrderMapper } from './application/mappers/flight-order.mapper';
import { NewBookingMapper } from './application/mappers/new-booking.mapper';
import { BookingRepository } from './domain/booking.repository';
import { BookingMapper } from './infrastructure/persistence/prisma/mappers/booking.mapper';
import { BookingRowsMapper } from './infrastructure/persistence/prisma/mappers/booking-rows.mapper';
import { PrismaBookingRepository } from './infrastructure/persistence/prisma/prisma-booking.repository';
import { BookingsController } from './presentation/controllers/bookings.controller';
import { ExpirePendingBookingsJob } from './presentation/jobs/expire-pending-bookings.job';
import { SendBookingConfirmationMailListener } from './presentation/listeners/send-booking-confirmation-mail.listener';

@Module({
  imports: [
    FlightsModule,
    PassengersModule,
    ThrottlerModule.forRoot([{ ttl: ENV.THROTTLE_TTL, limit: ENV.THROTTLE_LIMIT }]),
  ],
  controllers: [BookingsController],
  providers: [
    BookingMapper,
    BookingRowsMapper,
    NewBookingMapper,
    FlightOrderMapper,
    BookingService,
    BookingConfirmationService,
    ExpirePendingBookingsJob,
    SendBookingConfirmationMailListener,
    { provide: BookingRepository, useClass: PrismaBookingRepository },
  ],
})
export class BookingsModule {}
