import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { AirlineLogo } from '@/components/airline-logo';
import { Icons } from '@/components/icons';
import { PersonAvatar } from '@/components/layout/person-avatar';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useBookings } from '@/hooks/queries/bookings/use-bookings';
import { money } from '@/lib/format';

const PARAMS = { page: 1, perPage: 5 };

export function RecentBookingsTile() {
  const t = useTranslations('overview');
  const locale = useLocale();
  const { data, isPending } = useBookings(PARAMS);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>{t('recent')}</CardTitle>
        <CardAction>
          <Link href="/bookings" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
            {t('see')}
            <Icons.arrowRight />
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {isPending && <Skeleton className="h-40 w-full" />}
        {data?.items.length === 0 && <p className="text-muted-foreground text-sm">{t('none')}</p>}
        {data?.items.map((booking) => (
          <Link
            key={booking.id}
            href={`/bookings/${booking.id}`}
            className="hover:bg-accent/50 -mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-1"
          >
            <PersonAvatar name={booking.customer.name} detail={booking.route} />
            <span className="ml-auto flex gap-1">
              {booking.airlines.map((airline) => (
                <AirlineLogo key={airline.code} airline={airline} className="size-6" />
              ))}
            </span>
            <span className="text-sm font-medium tabular-nums">{money(booking.total, locale)}</span>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
