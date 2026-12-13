import { Injectable } from '@nestjs/common';
import type { DueReminder, ReminderStage } from '../domain/booking-reminder';
import { BookingRepository } from '../domain/booking.repository';

@Injectable()
export class BookingReminderService {
  constructor(private readonly bookings: BookingRepository) {}

  // A 1-hour-wide window matching the job's own tick: every departure is claimed exactly once across ticks.
  dueForStage(stage: ReminderStage, hoursBefore: number): Promise<DueReminder[]> {
    const ms = 3600_000;
    const now = new Date();
    const from = new Date(now.getTime() + hoursBefore * ms);
    const to = new Date(from.getTime() + ms);
    return this.bookings.dueForReminder(stage, from, to);
  }
}
