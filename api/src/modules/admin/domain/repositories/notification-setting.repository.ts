import type { NotificationChoices } from '@sky-airlines/contracts';

export interface NotificationSettings extends NotificationChoices {
  seenAt: Date | null;
}

export interface MailSubscriber {
  userId: string;
  email: string;
  emailed: string[];
  since: Date;
}

/** What each admin has read and chose to receive. */
export abstract class NotificationSettingRepository {
  /**
   * Reads an admin's settings.
   *
   * @param userId The admin.
   * @returns {Promise<NotificationSettings>} Everything shown, nothing mailed, when never set.
   */
  abstract of(userId: string): Promise<NotificationSettings>;

  /**
   * Remembers that the admin has read the list, now.
   *
   * @param userId The admin.
   */
  abstract markSeen(userId: string): Promise<void>;

  /**
   * Keeps an admin's choices. E-mails start again from now: the past is not mailed.
   *
   * @param userId The admin.
   * @param choices What to hide and what to mail.
   */
  abstract choose(userId: string, choices: NotificationChoices): Promise<void>;

  /**
   * Lists the active admins who asked for e-mails.
   *
   * @returns {Promise<MailSubscriber[]>} With the instant their last mail covers.
   */
  abstract subscribers(): Promise<MailSubscriber[]>;

  /**
   * Remembers what an admin has been mailed.
   *
   * @param userId The admin.
   * @param until Everything before it has left.
   */
  abstract recordMailed(userId: string, until: Date): Promise<void>;
}
