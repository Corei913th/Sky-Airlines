import { Module } from '@nestjs/common';
import { AdminTodoModule } from '../todo/admin-todo.module';
import { NotificationFeedReader } from './application/queries/notification-feed.reader';
import { NotificationInbox } from './application/queries/notification-inbox';
import { NotificationSettingRepository } from './domain/notification-setting.repository';
import { PrismaNotificationFeedReader } from './infrastructure/readers/prisma-notification-feed.reader';
import { PrismaNotificationSettingRepository } from './infrastructure/repositories/prisma-notification-setting.repository';
import { AdminNotificationsController } from './presentation/admin-notifications.controller';
import { SendNotificationMailsJob } from './presentation/jobs/send-notification-mails.job';

@Module({
  imports: [AdminTodoModule],
  controllers: [AdminNotificationsController],
  providers: [
    NotificationInbox,
    SendNotificationMailsJob,
    { provide: NotificationFeedReader, useClass: PrismaNotificationFeedReader },
    { provide: NotificationSettingRepository, useClass: PrismaNotificationSettingRepository },
  ],
})
export class AdminNotificationsModule {}
