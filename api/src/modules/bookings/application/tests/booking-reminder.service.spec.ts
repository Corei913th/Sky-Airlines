import type { BookingRepository } from '../../domain/booking.repository';
import { BookingReminderService } from '../booking-reminder.service';

describe('BookingReminderService', () => {
  const bookings = { dueForReminder: jest.fn() };
  const service = new BookingReminderService(bookings as unknown as BookingRepository);

  beforeEach(() => jest.resetAllMocks());

  it('asks for the 1-hour window that starts hoursBefore from now', async () => {
    bookings.dueForReminder.mockResolvedValue([]);
    const now = new Date('2030-06-01T00:00:00.000Z');
    jest.useFakeTimers().setSystemTime(now);

    await service.dueForStage('H48', 48);

    expect(bookings.dueForReminder).toHaveBeenCalledWith(
      'H48',
      new Date('2030-06-03T00:00:00.000Z'),
      new Date('2030-06-03T01:00:00.000Z'),
    );
    jest.useRealTimers();
  });

  it('returns what the repository claimed', async () => {
    const due = [{ reference: 'b1' }];
    bookings.dueForReminder.mockResolvedValue(due);

    await expect(service.dueForStage('H3', 3)).resolves.toBe(due);
  });
});
