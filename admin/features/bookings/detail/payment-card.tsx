import type { AdminBookingDetail } from '@sky-airlines/contracts';
import { useLocale, useTranslations } from 'next-intl';
import { money } from '@/lib/format';
import { AttemptRow } from './attempt-row';
import { DetailCard } from './detail-card';
import { Fact } from './fact';

export function PaymentCard({ booking }: Readonly<{ booking: AdminBookingDetail }>) {
  const t = useTranslations('bookings');
  const locale = useLocale();
  const amounts = [
    ['supplier', booking.supplierTotal],
    ['fee', booking.platformFee],
    ['total', booking.total],
    ['paid', booking.paid],
  ] as const;

  return (
    <DetailCard icon="creditCard" title={t('amounts')}>
      <div className="space-y-2">
        {amounts.map(([name, value]) => (
          <Fact key={name} label={t(name)}>
            <span className="tabular-nums">{money(value, locale)}</span>
          </Fact>
        ))}
      </div>
      <div className="space-y-3 border-t pt-4">
        <h3 className="font-semibold">{t('attempts')}</h3>
        {booking.attempts.length === 0 && <p className="text-muted-foreground">{t('noAttempt')}</p>}
        {booking.attempts.map((attempt) => (
          <AttemptRow key={attempt.reference} attempt={attempt} />
        ))}
      </div>
    </DetailCard>
  );
}
