import Link from 'next/link';
import type { AdminPaymentDetail } from '@sky-airlines/contracts';
import { useLocale, useTranslations } from 'next-intl';
import { AttemptBadge } from '@/components/attempt-badge';
import { Icons } from '@/components/icons';
import { StatusBadge } from '@/components/status-badge';
import { buttonVariants } from '@/components/ui/button';
import { AttemptRow } from '@/features/bookings/detail/attempt-row';
import { DetailCard } from '@/features/bookings/detail/detail-card';
import { Fact } from '@/features/bookings/detail/fact';
import { dateTime, money } from '@/lib/format';

export function PaymentSheet({ payment }: Readonly<{ payment: AdminPaymentDetail }>) {
  const t = useTranslations();
  const locale = useLocale();

  return (
    <div className="space-y-4">
      {payment.mismatch && (
        <p
          role="alert"
          className="border-destructive/30 bg-destructive/10 text-destructive flex items-center gap-2 rounded-xl border p-4 font-medium"
        >
          <Icons.warning className="size-5 shrink-0" />
          {t('payments.mismatchText')}
        </p>
      )}
      <div className="grid gap-4 lg:grid-cols-2">
        <DetailCard icon="creditCard" title={t('payments.transaction')}>
          <AttemptRow attempt={payment} />
          <Fact label={t('payments.ourReference')} className="font-mono">
            {payment.reference}
          </Fact>
          {payment.completedAt && (
            <Fact label={t('payments.completed')}>{dateTime(payment.completedAt, locale)}</Fact>
          )}
        </DetailCard>
        <DetailCard icon="page" title={t('payments.booking')}>
          <Fact label={t('bookings.status')}>
            <StatusBadge status={payment.booking.status} />
          </Fact>
          <Fact label={t('bookings.total')}>{money(payment.booking.total, locale)}</Fact>
          <Fact label={t('payments.received')}>{money(payment.paid, locale)}</Fact>
          <Fact label={t('bookings.customer')}>{payment.customer.email}</Fact>
          <Link
            href={`/bookings/${payment.bookingId}`}
            className={buttonVariants({ variant: 'outline' })}
          >
            {t('payments.open')}
            <Icons.arrowRight />
          </Link>
        </DetailCard>
        <DetailCard icon="clock" title={t('payments.events')}>
          {payment.events.length === 0 && (
            <p className="text-muted-foreground">{t('payments.noEvent')}</p>
          )}
          {payment.events.map(({ type, occurredAt }) => (
            <Fact key={`${type}-${occurredAt}`} label={dateTime(occurredAt, locale)}>
              {type}
            </Fact>
          ))}
        </DetailCard>
        <DetailCard icon="creditCard" title={t('payments.others')}>
          {payment.others.length === 0 && (
            <p className="text-muted-foreground">{t('payments.noOther')}</p>
          )}
          {payment.others.map((other) => (
            <Link
              key={other.reference}
              href={`/payments/${encodeURIComponent(other.reference)}`}
              className="hover:bg-accent/50 flex items-center justify-between gap-2 rounded-lg p-2"
            >
              <span className="tabular-nums">{money(other.amount, locale)}</span>
              <span className="text-muted-foreground">{dateTime(other.createdAt, locale)}</span>
              <AttemptBadge status={other.status} />
            </Link>
          ))}
        </DetailCard>
      </div>
    </div>
  );
}
