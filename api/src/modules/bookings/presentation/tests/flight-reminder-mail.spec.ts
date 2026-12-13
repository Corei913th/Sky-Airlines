import type { DueReminder } from '../../domain/booking-reminder';
import { buildFlightReminderMail } from '../jobs/flight-reminder-mail';

const reminder: DueReminder = {
  reference: 'ABC123',
  email: 'ada@example.com',
  travellerName: 'Ada',
  origin: 'DLA',
  originName: 'Douala',
  destination: 'CDG',
  destinationName: 'Paris CDG',
  departureAt: new Date('2030-06-01T10:05:00Z'),
};

describe('buildFlightReminderMail', () => {
  it('names the hours-before window and the reference in the subject', () => {
    const mail = buildFlightReminderMail(reminder, 48);

    expect(mail.subject).toContain('48h');
    expect(mail.subject).toContain('ABC123');
  });

  it('greets the traveller and states the route and reference', () => {
    const mail = buildFlightReminderMail(reminder, 3);

    expect(mail.text).toContain('Ada');
    expect(mail.text).toContain('Douala (DLA)');
    expect(mail.text).toContain('Paris CDG (CDG)');
    expect(mail.text).toContain('ABC123');
  });

  it("writes the departure as the airport's local time, whatever the server's time zone", () => {
    const mail = buildFlightReminderMail(reminder, 48);

    expect(mail.html).toContain('samedi 1 juin 2030');
  });
});
