import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import type { NotificationType } from '@sky-airlines/contracts';
import { LoggerService } from '@/infrastructure/logger/logger';
import { AbstractMailService } from '@/infrastructure/mail/abstracts/mail-service';
import { NotificationFeedRepository } from '../../domain/repositories/notification-feed.repository';
import {
  type MailSubscriber,
  NotificationSettingRepository,
} from '../../domain/repositories/notification-setting.repository';
import { buildNotificationMail } from './notification-mail';

const SETTLE_MS = 60_000;

@Injectable()
export class SendNotificationMailsJob {
  constructor(
    private readonly feed: NotificationFeedRepository,
    private readonly settings: NotificationSettingRepository,
    private readonly mail: AbstractMailService,
    private readonly logger: LoggerService,
  ) {}

  @Cron(CronExpression.EVERY_5_MINUTES, { waitForCompletion: true })
  async send(): Promise<void> {
    for (const subscriber of await this.settings.subscribers()) {
      // One refused mailbox must not hide the others' mail.
      await this.deliver(subscriber).catch((error: Error) =>
        this.logger.error(`Notifications not sent to ${subscriber.userId}`, error.stack),
      );
    }
  }

  // A minute behind, so that a write still being committed is not skipped.
  private async deliver({ userId, email, emailed, since }: MailSubscriber): Promise<void> {
    const until = new Date(Date.now() - SETTLE_MS);
    if (until <= since) return;
    const wanted = (type: NotificationType) => emailed.includes(type);
    const events = (await this.feed.since(since)).filter(
      ({ type, at }) => wanted(type) && Date.parse(at) <= until.getTime(),
    );
    if (events.length > 0) {
      await this.mail.sendMail({ to: email, ...buildNotificationMail(events) });
      if (!this.mail.isAvailable()) return;
    }
    // Also when nothing matched: a type ticked later must not bring back old events.
    await this.settings.recordMailed(userId, until);
  }
}
