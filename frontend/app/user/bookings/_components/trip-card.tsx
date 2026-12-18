import Link from 'next/link';
import type { Booking } from '@sky-airlines/contracts';
import { AirlineLogo } from '@/components/flight/airline-logo';
import { ROUTES } from '@/constants/routes';
import { formatMoney } from '@/lib/format-money';
import { effectiveStatus } from '../_lib/bucket';
import { tripRoute } from '../_lib/trip-route';
import { TripActions } from './trip-actions';
import { TripStatusBadge } from './trip-status-badge';

const plural = new Intl.PluralRules('fr');

export function TripCard({ booking, now }: Readonly<{ booking: Booking; now: number }>) {
  const status = effectiveStatus(booking, now);
  const { origin, destination, roundTrip, days, airline, destinationPhoto } = tripRoute(booking);
  const count = booking.travellers.length;

  return (
    <article className="flex flex-col gap-4 rounded-xl border bg-card p-4 transition-shadow duration-200 hover:shadow-md sm:flex-row sm:items-center">
      <div
        aria-hidden
        className="h-32 w-full shrink-0 rounded-lg bg-muted bg-cover bg-center sm:size-28"
        style={
          destinationPhoto ? { backgroundImage: `url(/photos/dest-${destinationPhoto}.jpg)` } : {}
        }
      />
      <div className="min-w-0 flex-1 space-y-2">
        <TripStatusBadge booking={booking} status={status} />
        <h2 className="text-lg font-semibold">
          <Link
            href={ROUTES.booking(booking.id)}
            className="rounded-sm outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {origin}{' '}
            <span role="img" aria-label={roundTrip ? 'aller-retour' : 'vers'}>
              {roundTrip ? '⇄' : '→'}
            </span>{' '}
            {destination}
          </Link>
        </h2>
        <p className="text-sm text-muted-foreground">{days}</p>
        <p className="flex items-center gap-2 text-sm">
          <AirlineLogo airline={airline} className="size-6" />
          {airline.name}
        </p>
        <p className="text-sm text-muted-foreground">
          {count} {plural.select(count) === 'one' ? 'voyageur' : 'voyageurs'} ·{' '}
          <span className="font-semibold text-foreground">{formatMoney(booking.total)}</span>
        </p>
      </div>
      <TripActions booking={booking} status={status} />
    </article>
  );
}
