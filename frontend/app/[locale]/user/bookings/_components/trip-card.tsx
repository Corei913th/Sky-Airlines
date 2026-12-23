'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { Booking } from '@sky-airlines/contracts';
import { AirlineLogo } from '@/components/flight/airline-logo';
import { ROUTES } from '@/constants/routes';
import { formatMoney } from '@/lib/format-money';
import { useDisplayAmount } from '@/hooks/use-display-amount';
import { effectiveStatus } from '../_lib/bucket';
import { tripRoute } from '../_lib/trip-route';
import { TripActions } from './trip-actions';
import { TripStatusBadge } from './trip-status-badge';

const photoStyle = (photo?: string) =>
  photo ? { backgroundImage: `url(/photos/dest-${photo}.jpg)` } : undefined;

export function TripCard({ booking, now }: Readonly<{ booking: Booking; now: number }>) {
  const show = useDisplayAmount();
  const t = useTranslations('trips');
  const common = useTranslations('common');
  const status = effectiveStatus(booking, now);
  const { origin, destination, roundTrip, days, airline, destinationPhoto } = tripRoute(booking);
  const count = booking.travellers.length;
  const seats = booking.slices.flatMap((slice) =>
    slice.segments.flatMap((segment) => segment.seats ?? []),
  );

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border bg-card shadow-sm transition-shadow duration-200 hover:shadow-md sm:flex-row">
      <div
        aria-hidden
        className="flex h-24 w-full shrink-0 items-center justify-center bg-muted bg-cover bg-center sm:h-auto sm:w-32 sm:self-stretch md:w-36"
        style={photoStyle(destinationPhoto)}
      >
        {/* No photo of this city: the airline flying there stands in. */}
        {!destinationPhoto && (
          <AirlineLogo airline={airline} className="size-16 rounded-xl p-2 text-lg" />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-3 p-4">
        <div className="flex min-w-0 flex-col gap-1">
          <TripStatusBadge booking={booking} status={status} />
          <h2 className="text-lg font-semibold">
            <Link
              href={ROUTES.booking(booking.id)}
              className="rounded-sm outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {origin}{' '}
              <span role="img" aria-label={t(roundTrip ? 'roundTrip' : 'to')}>
                {roundTrip ? '⇄' : '→'}
              </span>{' '}
              {destination}
            </Link>
          </h2>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <span className="font-medium">{days}</span>
            <span className="flex items-center gap-1.5">
              <AirlineLogo airline={airline} className="size-6 rounded-md text-[10px]" />
              {airline.name}
            </span>
            <span>{common('travellers', { count })}</span>
            {seats.length > 0 && (
              <span>
                {common('seats', {
                  count: seats.length,
                  list: seats.map((s) => s.designator).join(', '),
                })}
              </span>
            )}
          </p>
          <p className="text-lg font-bold">{formatMoney(show(booking.total))}</p>
        </div>
        <TripActions booking={booking} status={status} />
      </div>
    </article>
  );
}
