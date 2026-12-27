import { Module } from '@nestjs/common';
import { BookingsModule } from '../../bookings/bookings.module';
import { BookingMapper } from '../../bookings/infrastructure/persistence/prisma/mappers/booking.mapper';
import { BookingDetailReader } from './application/queries/booking-detail.reader';
import { BookingListReader } from './application/queries/booking-list.reader';
import { DestinationsReader } from './application/queries/destinations.reader';
import { PrismaBookingDetailReader } from './infrastructure/readers/prisma-booking-detail.reader';
import { PrismaBookingListReader } from './infrastructure/readers/prisma-booking-list.reader';
import { PrismaDestinationsReader } from './infrastructure/readers/prisma-destinations.reader';
import { AdminBookingsController } from './presentation/admin-bookings.controller';

@Module({
  imports: [BookingsModule],
  controllers: [AdminBookingsController],
  providers: [
    BookingMapper,
    { provide: BookingListReader, useClass: PrismaBookingListReader },
    { provide: BookingDetailReader, useClass: PrismaBookingDetailReader },
    { provide: DestinationsReader, useClass: PrismaDestinationsReader },
  ],
  // Rechecking a case reads the booking first.
  exports: [BookingDetailReader],
})
export class AdminBookingsModule {}
