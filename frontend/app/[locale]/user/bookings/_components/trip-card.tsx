'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { Booking } from '@sky-airlines/contracts';
import { AirlineLogo } from '@/components/flight/airline-logo';
import { SliceRow } from '@/components/flight/slice-row';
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
  const { origin, destination, roundTrip, airline, destinationPhoto } = tripRoute(booking);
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
            <span className="flex items-center gap-1.5 font-medium">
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
        </div>
        {booking.slices.map((slice) => (
          <div key={slice.departingAt} className="space-y-1 rounded-lg bg-muted/50 p-3">
            <SliceRow slice={slice} />
            <p className="flex justify-between gap-4 text-sm">
              <span>{slice.originName}</span>
              <span className="text-right">{slice.destinationName}</span>
            </p>
          </div>
        ))}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xl font-bold">{formatMoney(show(booking.total))}</p>
          <TripActions booking={booking} status={status} />
        </div>
      </div>
    </article>
  );
}
