import type { AdminBookingDetail } from '@sky-airlines/contracts';
import { useLocale, useTranslations } from 'next-intl';
import { dateTime, money } from '@/lib/format';
import { AttemptRow } from './attempt-row';
import { DetailCard } from './detail-card';
import { Fact } from './fact';

export function PaymentCard({ booking }: Readonly<{ booking: AdminBookingDetail }>) {
  const t = useTranslations('bookings');
  const locale = useLocale();
  const paid = Number(booking.paid.amount);

  return (
    <DetailCard icon="creditCard" title={t('amounts')}>
      <div className="space-y-2">
        <Fact label={t('paid')} className={paid > 0 ? 'text-success text-lg' : 'text-lg'}>
          {money(booking.paid, locale)}
        </Fact>
        <Fact label={t('supplier')} className="text-muted-foreground font-normal">
          {money(booking.supplierTotal, locale)}
        </Fact>
        <Fact label={t('fee')} className="text-muted-foreground font-normal">
          {money(booking.platformFee, locale)}
        </Fact>
      </div>
      <div className="space-y-3 border-t pt-4">
        <h3 className="font-semibold">{t('attempts')}</h3>
        {booking.attempts.length === 0 && <p className="text-muted-foreground">{t('noAttempt')}</p>}
        {booking.attempts.map((attempt) => (
          <AttemptRow key={attempt.reference} attempt={attempt} />
        ))}
      </div>
      {booking.events.length > 0 && (
        <div className="space-y-2 border-t pt-4">
          <h3 className="font-semibold">{t('events')}</h3>
          {booking.events.map((event, i) => (
            <Fact key={i} label={dateTime(event.occurredAt, locale)}>
              <span className="font-mono text-xs">{event.type}</span>
            </Fact>
          ))}
        </div>
      )}
    </DetailCard>
  );
}
