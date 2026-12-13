import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { PaidBookingService } from '../../application/paid-booking.service';
import { PaymentSucceeded } from '../../domain/events/payment-succeeded.event';

@Injectable()
export class ConfirmPaidBookingListener {
  constructor(private readonly paidBookings: PaidBookingService) {}

  @OnEvent(PaymentSucceeded.name)
  async handle({ bookingId }: PaymentSucceeded): Promise<void> {
    await this.paidBookings.confirm(bookingId);
  }
}
