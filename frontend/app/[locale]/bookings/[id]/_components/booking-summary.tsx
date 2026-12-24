import { useTranslations } from 'next-intl';
import { pageLocale } from '@/lib/i18n/page-locale';
import { ChevronDown } from 'lucide-react';
import { type Booking, Locale } from '@sky-airlines/contracts';
import { AirlineLogo } from '@/components/flight/airline-logo';
import { formatDay, formatTime } from '@/app/[locale]/flights/_lib/offer-facts';
import { formatMoney } from '@/lib/format-money';
import { useDisplayAmount } from '@/hooks/use-display-amount';
import { DeadlineBadge } from './deadline-badge';

// The clock part of an ISO date-time (hh:mm), as given, without any timezone shift.
const CLOCK_START = 11;
const CLOCK_END = 16;
const formatHour = (iso: string) => {
  const time = iso.slice(CLOCK_START, CLOCK_END);
  return pageLocale() === Locale.FR ? time.replace(':', ' h ') : time;
};

function SummaryBody({ booking }: Readonly<{ booking: Booking }>) {
  const common = useTranslations('common');
  return (
    <div className="space-y-4">
      {booking.slices.map((slice) => (
        <div key={`${slice.origin}-${slice.departingAt}`} className="flex items-start gap-3">
          <AirlineLogo airline={slice.segments[0].carrier} />
          <div className="min-w-0 text-sm">
            <p className="font-semibold">
              {slice.originName} → {slice.destinationName}
            </p>
            <p className="text-foreground">
              {formatDay(slice.departingAt)}, {formatTime(slice.departingAt)} –{' '}
              {formatTime(slice.arrivingAt)}
            </p>
          </div>
        </div>
      ))}
      <ul className="space-y-1 border-t pt-3 text-sm">
        {booking.travellers.map((traveller) => (
          <li key={`${traveller.firstName}-${traveller.lastName}-${traveller.dateOfBirth}`}>
            {traveller.firstName} {traveller.lastName}
          </li>
        ))}
      </ul>
      {booking.expiresAt && (
        <DeadlineBadge>
          {common('validUntil', { time: formatHour(booking.expiresAt) })}
        </DeadlineBadge>
      )}
    </div>
  );
}

export function BookingSummary({ booking }: Readonly<{ booking: Booking }>) {
  const show = useDisplayAmount();
  const t = useTranslations('offer');
  const total = formatMoney(show(booking.total));
  return (
    <>
      <aside className="hidden space-y-4 rounded-xl border bg-card p-4 shadow-sm lg:sticky lg:top-24 lg:block">
        <p className="text-sm text-foreground">{t('totalAll')}</p>
        <p className="text-2xl font-bold">{total}</p>
        <SummaryBody booking={booking} />
      </aside>
      <details className="group rounded-xl border bg-card shadow-sm max-lg:order-first lg:hidden">
        <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-3 px-4 py-2 transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring active:bg-accent">
          <span className="text-sm font-semibold">Total</span>
          <span className="ml-auto text-2xl font-bold">{total}</span>
          <ChevronDown
            aria-hidden
            className="size-5 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
          />
        </summary>
        <div className="border-t p-4">
          <SummaryBody booking={booking} />
        </div>
      </details>
    </>
  );
}
