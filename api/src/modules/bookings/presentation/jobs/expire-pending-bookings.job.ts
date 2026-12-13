import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { BookingService } from '../../application/booking.service';

@Injectable()
export class ExpirePendingBookingsJob {
  constructor(private readonly bookings: BookingService) {}

  @Cron(CronExpression.EVERY_5_HOURS)
  async expire(): Promise<void> {
    await this.bookings.expirePending();
  }
}
