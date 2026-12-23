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
        className="flex h-40 w-full shrink-0 items-center justify-center bg-muted bg-cover bg-center sm:h-auto sm:w-40 sm:self-stretch md:w-48"
        style={photoStyle(destinationPhoto)}
      >
        {/* No photo of this city: the airline flying there stands in. */}
        {!destinationPhoto && (
          <AirlineLogo airline={airline} className="size-24 rounded-2xl p-3 text-2xl" />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 sm:p-6 md:flex-row">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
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
          <p className="text-base font-medium">{days}</p>
          <p className="flex items-center gap-2 text-sm">
            <AirlineLogo airline={airline} />
            {airline.name}
          </p>
          <p className="text-2xl font-bold">{formatMoney(show(booking.total))}</p>
          <p className="text-sm">{common('travellers', { count })}</p>
          {seats.length > 0 && (
            <p className="text-sm">
              {common('seats', {
                count: seats.length,
                list: seats.map((s) => s.designator).join(', '),
              })}
            </p>
          )}
        </div>
        <TripActions booking={booking} status={status} />
      </div>
    </article>
  );
}
