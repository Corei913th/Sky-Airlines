import { ConflictException, Injectable } from '@nestjs/common';
import { PAYMENT_ERROR } from '@sky-airlines/contracts';
import { BookingService } from '../../bookings/application/booking.service';
import type { Booking } from '../../bookings/domain/booking';
import { PaymentGateway } from '../domain/payment-gateway';
import { PaymentSettlementRepository } from '../domain/payment-settlement.repository';
import { PaymentEventService } from './payment-event.service';

// The attempt ends only once the provider can no longer take the payer's money.
@Injectable()
export class PaymentAbandonService {
  constructor(
    private readonly bookings: BookingService,
    private readonly settlements: PaymentSettlementRepository,
    private readonly gateway: PaymentGateway,
    private readonly paymentEvents: PaymentEventService,
  ) {}

  async abandon(userId: string, bookingId: string): Promise<Booking> {
    const booking = await this.bookings.get(userId, bookingId);
    const reference = await this.settlements.findLiveProviderReference(booking.id);
    if (!reference) return booking;

    if (!(await this.gateway.close(reference))) throw inProgress();
    const event = await this.gateway.retrieve(reference);
    // Unknown to the provider proves nothing closed: the reconciliation gives such a page an hour before ending it.
    if (event) await this.paymentEvents.handle(event);

    if (await this.settlements.findLiveProviderReference(booking.id)) throw inProgress();
    return this.bookings.get(userId, bookingId);
  }
}

function inProgress(): ConflictException {
  return new ConflictException({
    message: 'This payment is under way and cannot be left',
    data: { code: PAYMENT_ERROR.PAYMENT_IN_PROGRESS },
  });
}
