import { Injectable, NotFoundException } from '@nestjs/common';
import { BookingStatus } from '@sky-airlines/contracts';
import { OrderRecoveryService } from '../../../../bookings/application/order-recovery.service';
import { PaymentVerificationService } from '../../../../payments/application/payment-verification.service';
import { BookingDetailReader } from '../../../bookings/application/queries/booking-detail.reader';

@Injectable()
export class RecheckBookingHandler {
  constructor(
    private readonly bookings: BookingDetailReader,
    private readonly verification: PaymentVerificationService,
    private readonly recovery: OrderRecoveryService,
  ) {}

  // Asks the providers again, as the jobs do. It never places an order itself.
  async execute(bookingId: string): Promise<void> {
    const found = await this.bookings.read(bookingId);
    if (!found) throw new NotFoundException('Booking not found');

    const booking = await this.verification.verify(found.customer.id, bookingId);
    if (booking.status === BookingStatus.CONFIRMING) await this.recovery.recover();
  }
}
