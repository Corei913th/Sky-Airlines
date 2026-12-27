'use client';

import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { PaymentBadge, StatusBadge } from '@/components/status-badge';
import { AttemptBadge } from '@/components/attempt-badge';
import { Failed } from '@/components/states';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useBookings } from '@/hooks/queries/bookings/use-bookings';
import { usePayments } from '@/hooks/queries/payments/use-payments';
import { dateTime, money } from '@/lib/format';

// The most one page of the API gives; older lines are announced, not shown.
const PER_PAGE = 50;
const LINE = 'hover:bg-accent/50 -mx-2 flex flex-wrap items-center gap-2 rounded-lg px-2 py-2';

export function CustomerHistory({ customerId }: Readonly<{ customerId: string }>) {
  const t = useTranslations('customer');
  const locale = useLocale();
  const params = { page: 1, perPage: PER_PAGE, customerId };
  const bookingPage = useBookings(params);
  const paymentPage = usePayments(params);
  const bookings = bookingPage.data?.items;
  const payments = paymentPage.data?.items;
  const retry = () => Promise.all([bookingPage.refetch(), paymentPage.refetch()]);

  if (bookingPage.isError || paymentPage.isError) return <Failed onRetry={retry} />;

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>{t('bookings')}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col">
          {!bookings && <Skeleton className="h-24 w-full" />}
          {(bookingPage.data?.total ?? 0) > PER_PAGE && (
            <p className="text-muted-foreground text-xs">{t('latest', { count: PER_PAGE })}</p>
          )}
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
          {(paymentPage.data?.total ?? 0) > PER_PAGE && (
            <p className="text-muted-foreground text-xs">{t('latest', { count: PER_PAGE })}</p>
          )}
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
