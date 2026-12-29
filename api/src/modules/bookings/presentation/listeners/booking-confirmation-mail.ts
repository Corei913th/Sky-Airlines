import { BaggageType } from '@sky-airlines/contracts';
import { MailLayoutHelper } from '@/infrastructure/mail/ressources/templates/mail-layout.helper';
import type { BookingToConfirm } from '../../domain/booking';

interface Section {
  title: string;
  lines: string[];
}

const BAG_LABELS: Record<BaggageType, string> = {
  [BaggageType.CHECKED]: 'Bagage en soute',
  [BaggageType.CARRY_ON]: 'Bagage cabine',
};

/** The French confirmation mail of a booking: the same sections as plain text and as HTML. */
export function buildBookingConfirmationMail(booking: BookingToConfirm, reference: string) {
  const sections: Section[] = [
    { title: 'Référence de réservation', lines: [reference] },
    ...booking.slices.map((slice, i) => ({
      title: `${booking.slices.length > 1 ? (i === 0 ? 'Aller' : 'Retour') : 'Vol'} : ${slice.originName} (${slice.origin}) → ${slice.destinationName} (${slice.destination})`,
      lines: [
        `${localDate(slice.departingAt)} → ${localDate(slice.arrivingAt)}`,
        ...slice.segments.flatMap((s) => [
          `${s.carrier.name} ${s.flightNumber} : ${s.origin} → ${s.destination}`,
          ...(s.seats ?? []).map((seat) => `Siège ${seat.designator} (${seat.traveller})`),
          ...(s.bags ?? []).map(
            (bag) =>
              `${BAG_LABELS[bag.type]}${bag.maxWeightKg === null ? '' : ` ${bag.maxWeightKg} kg`} × ${bag.quantity} (${bag.traveller})`,
          ),
        ]),
      ],
    })),
    { title: 'Voyageurs', lines: booking.travellers.map((t) => `${t.firstName} ${t.lastName}`) },
    { title: 'Montant payé', lines: [money(booking.total.amount, booking.total.currency)] },
  ];

  return {
    subject: `Votre réservation Sky Airlines est confirmée (${reference})`,
    text: sections.map((s) => `${s.title}\n${s.lines.join('\n')}`).join('\n\n'),
    html: MailLayoutHelper.wrap(
      'Votre réservation est confirmée',
      sections
        .map(
          (s) =>
            `<h3 style="margin: 24px 0 8px;">${escape(s.title)}</h3><p style="margin: 0;">${s.lines.map(escape).join('<br>')}</p>`,
        )
        .join(''),
    ),
  };
}

const escape = (text: string): string => text.replace(/[&<>"']/g, (c) => `&#${c.codePointAt(0)};`);

// Flight times are the airport's local time: read them as UTC so no time zone shifts them.
const localDate = (time: string): string =>
  new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'full',
    timeStyle: 'short',
    timeZone: 'UTC',
  }).format(new Date(`${time}Z`));

const money = (amount: string, currency: string): string =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency }).format(Number(amount));
