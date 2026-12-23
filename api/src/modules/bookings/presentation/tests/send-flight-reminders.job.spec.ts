import type { AbstractMailService } from '@/infrastructure/mail/abstracts/mail-service';
import type { DueReminder } from '../../domain/booking-reminder';
import type { BookingReminderService } from '../../application/booking-reminder.service';
import { SendFlightRemindersJob } from '../jobs/send-flight-reminders.job';

const reminder = (overrides: Partial<DueReminder> = {}): DueReminder => ({
  reference: 'ABC123',
  email: 'ada@example.com',
  travellerName: 'Ada',
  origin: 'DLA',
  originName: 'Douala',
  destination: 'CDG',
  destinationName: 'Paris CDG',
  departureAt: new Date('2030-06-01T10:05:00Z'),
  ...overrides,
});

describe('SendFlightRemindersJob', () => {
  const reminders = { dueForStage: jest.fn() };
  const mail = { sendMail: jest.fn() };
  const job = new SendFlightRemindersJob(
    reminders as unknown as BookingReminderService,
    mail as unknown as AbstractMailService,
  );

  beforeEach(() => jest.resetAllMocks());

  it('checks every reminder stage', async () => {
    reminders.dueForStage.mockResolvedValue([]);

    await job.send();

    expect(reminders.dueForStage).toHaveBeenCalledWith('H48', 48);
    expect(reminders.dueForStage).toHaveBeenCalledWith('H3', 3);
  });

  it('mails every traveller due a reminder', async () => {
    reminders.dueForStage.mockResolvedValueOnce([reminder()]).mockResolvedValueOnce([]);

    await job.send();

    expect(mail.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'ada@example.com',
        subject: expect.stringContaining('ABC123'),
      }),
    );
  });

  it('skips a booking with no contact email rather than mailing no one', async () => {
    reminders.dueForStage
      .mockResolvedValueOnce([reminder({ email: '' })])
      .mockResolvedValueOnce([]);

    await job.send();

    expect(mail.sendMail).not.toHaveBeenCalled();
  });
});
