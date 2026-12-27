import { Injectable } from '@nestjs/common';
import {
  type AdminNotification,
  type AdminNotifications,
  type AdminTodo,
  NotificationType,
} from '@sky-airlines/contracts';
import { NotificationFeedRepository } from '../../domain/repositories/notification-feed.repository';
import { NotificationSettingRepository } from '../../domain/repositories/notification-setting.repository';
import { TodoRepository } from '../../domain/repositories/todo.repository';

const KEPT_MS = 30 * 24 * 60 * 60_000;
const SHOWN = 50;

const ofCase = (todo: AdminTodo): AdminNotification => ({
  type: NotificationType.CASE,
  at: todo.since,
  bookingId: todo.bookingId,
  reference: todo.reference,
  email: todo.customer.email,
  amount: todo.total,
  case: todo.case,
});

@Injectable()
export class NotificationService {
  constructor(
    private readonly feed: NotificationFeedRepository,
    private readonly settings: NotificationSettingRepository,
    private readonly todos: TodoRepository,
  ) {}

  // The last 30 days of events, plus every case still open: a case stays counted until it is handled.
  async of(userId: string): Promise<AdminNotifications> {
    const [events, todos, { hidden, seenAt }] = await Promise.all([
      this.feed.since(new Date(Date.now() - KEPT_MS)),
      this.todos.findOpen(),
      this.settings.of(userId),
    ]);
    const muted: NotificationType[] = hidden;
    const shown = events.filter(({ type }) => !muted.includes(type)).slice(0, SHOWN);
    const fresh = shown.filter(({ at }) => !seenAt || Date.parse(at) > seenAt.getTime());
    const items = [...shown, ...todos.map(ofCase)].sort((a, b) => b.at.localeCompare(a.at));
    return { unread: fresh.length + todos.length, items };
  }
}
