import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { AbstractMailService } from '@/infrastructure/mail/abstracts/mail-service';
import { BookingReminderService } from '../../application/booking-reminder.service';
import { REMINDER_STAGES } from '../../domain/booking-reminder';
import { buildFlightReminderMail } from './flight-reminder-mail';

@Injectable()
export class SendFlightRemindersJob {
  constructor(
    private readonly reminders: BookingReminderService,
    private readonly mail: AbstractMailService,
  ) {}

  @Cron(CronExpression.EVERY_HOUR)
  async send(): Promise<void> {
    for (const { stage, hoursBefore } of REMINDER_STAGES) {
      const due = await this.reminders.dueForStage(stage, hoursBefore);
      for (const reminder of due) {
        if (!reminder.email) continue;
        await this.mail.sendMail({
          to: reminder.email,
          ...buildFlightReminderMail(reminder, hoursBefore),
        });
      }
    }
  }
}
