import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PaidBookingService } from '../../application/paid-booking.service';

@Injectable()
export class ConfirmPaidBookingsJob {
  private running = false;

  constructor(private readonly paidBookings: PaidBookingService) {}

  // Confirming waits on the supplier: a run that is still going is not started twice.
  @Cron(CronExpression.EVERY_MINUTE)
  async catchUp(): Promise<void> {
    if (this.running) return;
    this.running = true;
    try {
      await this.paidBookings.confirmAll();
    } finally {
      this.running = false;
    }
  }
}
