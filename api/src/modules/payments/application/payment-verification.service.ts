import { Injectable } from '@nestjs/common';
import { BookingService } from '../../bookings/application/booking.service';
import type { Booking } from '../../bookings/domain/booking';
import { PaymentGateway } from '../domain/payment-gateway';
import { PaymentSettlementRepository } from '../domain/payment-settlement.repository';
import { PaymentEventService } from './payment-event.service';

/** The payer is back from the payment page: ask the provider now, instead of waiting for its webhook or for the reconciliation. */
@Injectable()
export class PaymentVerificationService {
  constructor(
    private readonly bookings: BookingService,
    private readonly settlements: PaymentSettlementRepository,
    private readonly gateway: PaymentGateway,
    private readonly paymentEvents: PaymentEventService,
  ) {}

  // The confirmation with the supplier follows the payment asynchronously: the booking read here may still be PENDING for a moment.
  async verify(userId: string, bookingId: string): Promise<Booking> {
    const booking = await this.bookings.get(userId, bookingId);

    const reference = await this.settlements.findLiveProviderReference(booking.id);
    if (!reference) return booking;

    const event = await this.gateway.retrieve(reference);
    if (event) await this.paymentEvents.handle(event);
    return this.bookings.get(userId, bookingId);
  }
}
