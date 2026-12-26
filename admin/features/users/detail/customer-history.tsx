'use client';

import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { PaymentBadge, StatusBadge } from '@/components/status-badge';
import { AttemptBadge } from '@/components/attempt-badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useBookings } from '@/hooks/queries/bookings/use-bookings';
import { usePayments } from '@/hooks/queries/payments/use-payments';
import { dateTime, money } from '@/lib/format';

// The most one page of the API gives.
const PER_PAGE = 50;
const LINE = 'hover:bg-accent/50 -mx-2 flex flex-wrap items-center gap-2 rounded-lg px-2 py-2';

/** Everything this customer booked and tried to pay, newest first. */
export function CustomerHistory({ customerId }: Readonly<{ customerId: string }>) {
  const t = useTranslations('customer');
  const locale = useLocale();
  const params = { page: 1, perPage: PER_PAGE, customerId };
  const bookings = useBookings(params).data?.items;
  const payments = usePayments(params).data?.items;

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>{t('bookings')}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col">
          {!bookings && <Skeleton className="h-24 w-full" />}
          {bookings?.length === 0 && <p className="text-muted-foreground text-sm">{t('none')}</p>}
          {bookings?.map((booking) => (
            <Link key={booking.id} href={`/bookings/${booking.id}`} className={LINE}>
              <span className="grid">
                <span className="text-sm font-medium">{booking.route}</span>
                <span className="text-muted-foreground text-xs">{booking.airports}</span>
              </span>
              <span className="ml-auto text-sm tabular-nums">{money(booking.total, locale)}</span>
              <StatusBadge status={booking.status} />
              <PaymentBadge payment={booking.payment} />
            </Link>
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{t('payments')}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col">
          {!payments && <Skeleton className="h-24 w-full" />}
          {payments?.length === 0 && <p className="text-muted-foreground text-sm">{t('none')}</p>}
          {payments?.map((payment) => (
            <Link key={payment.reference} href={`/bookings/${payment.bookingId}`} className={LINE}>
              <span className="grid">
                <span className="font-mono text-xs">{payment.reference}</span>
                <span className="text-muted-foreground text-xs">
                  {dateTime(payment.createdAt, locale)}
                </span>
              </span>
              <span className="ml-auto text-sm tabular-nums">{money(payment.amount, locale)}</span>
              <AttemptBadge status={payment.status} />
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
