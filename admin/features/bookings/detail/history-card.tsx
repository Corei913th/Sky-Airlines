import type { AdminBookingDetail } from '@sky-airlines/contracts';
import { useLocale, useTranslations } from 'next-intl';
import { dateTime } from '@/lib/format';
import { BookingActions } from './booking-actions';
import { DetailCard } from './detail-card';
import { Fact } from './fact';

const DATES = ['createdAt', 'confirmedAt', 'cancelledAt', 'expiresAt'] as const;

export function HistoryCard({ booking }: Readonly<{ booking: AdminBookingDetail }>) {
  const t = useTranslations();
  const locale = useLocale();

  return (
    <DetailCard icon="clock" title={t('bookings.history')}>
      {DATES.map((name) => {
        const date = booking[name];
        return (
          date && (
            <Fact key={name} label={t(`bookings.${name}`)}>
              {dateTime(date, locale)}
            </Fact>
          )
        );
      })}
      <div className="space-y-2 border-t pt-4">
        <h3 className="font-semibold">{t('bookings.notes')}</h3>
        {booking.notes.length === 0 && (
          <p className="text-muted-foreground">{t('bookings.noNote')}</p>
        )}
        {booking.notes.map((note) => (
          <p key={note.case}>
            <strong>{t(`cases.${note.case}`)}</strong> : {note.note}
            <br />
            <span className="text-muted-foreground">
              {note.author} · {dateTime(note.createdAt, locale)}
            </span>
          </p>
        ))}
      </div>
      <BookingActions bookingId={booking.id} />
    </DetailCard>
  );
}
