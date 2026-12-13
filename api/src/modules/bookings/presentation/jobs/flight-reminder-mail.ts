import { MailLayoutHelper } from '@/infrastructure/mail/ressources/templates/mail-layout.helper';
import type { DueReminder } from '../../domain/booking-reminder';

/** The French reminder mail sent as a flight's departure approaches, the same content as plain text and HTML. */
export function buildFlightReminderMail(reminder: DueReminder, hoursBefore: number) {
  const route = `${reminder.originName} (${reminder.origin}) → ${reminder.destinationName} (${reminder.destination})`;
  const when = localDate(reminder.departureAt);
  const subject = `Votre vol part dans ${hoursBefore}h (${reminder.reference})`;
  const lines = [
    `Bonjour ${reminder.travellerName},`,
    `Votre vol ${route} décolle le ${when}.`,
    `Référence de réservation : ${reminder.reference}`,
  ];

  return {
    subject,
    text: lines.join('\n'),
    html: MailLayoutHelper.wrap(
      subject,
      lines.map((line) => `<p style="margin: 0 0 8px;">${escape(line)}</p>`).join(''),
    ),
  };
}

const escape = (text: string): string => text.replace(/[&<>"']/g, (c) => `&#${c.codePointAt(0)};`);

// Flight times are the airport's local time: read them as UTC so no time zone shifts them.
const localDate = (date: Date): string =>
  new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'full',
    timeStyle: 'short',
    timeZone: 'UTC',
  }).format(date);
