import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { ENV } from '@/config/env';
import { DuffelModule } from '@/infrastructure/duffel/duffel.module';
import { FlightService } from './application/flight.service';
import { FlightSupplier } from './domain/flight-supplier';
import { DuffelFlightSupplier } from './infrastructure/duffel/duffel-flight.supplier';
import { FlightsController } from './presentation/controllers/flights.controller';

@Module({
  imports: [
    DuffelModule,
    ThrottlerModule.forRoot([{ ttl: ENV.THROTTLE_TTL, limit: ENV.THROTTLE_LIMIT }]),
  ],
  controllers: [FlightsController],
  providers: [FlightService, { provide: FlightSupplier, useClass: DuffelFlightSupplier }],
  exports: [FlightSupplier],
})
export class FlightsModule {}
