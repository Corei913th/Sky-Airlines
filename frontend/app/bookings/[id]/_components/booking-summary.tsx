import { ChevronUp } from 'lucide-react';
import type { Booking } from '@sky-airlines/contracts';
import { AirlineLogo } from '@/components/flight/airline-logo';
import { formatDay, formatTime } from '@/app/flights/_lib/offer-facts';
import { formatMoney } from '@/lib/format-money';

// The clock part of an ISO date-time (hh:mm), as given, without any timezone shift.
const CLOCK_START = 11;
const CLOCK_END = 16;
const formatHour = (iso: string) => iso.slice(CLOCK_START, CLOCK_END).replace(':', ' h ');

function SummaryBody({ booking }: Readonly<{ booking: Booking }>) {
  return (
    <div className="space-y-4">
      {booking.slices.map((slice) => (
        <div key={`${slice.origin}-${slice.departingAt}`} className="flex items-start gap-3">
          <AirlineLogo airline={slice.segments[0].carrier} />
          <div className="min-w-0 text-sm">
            <p className="font-semibold">
              {slice.originName} → {slice.destinationName}
            </p>
            <p className="text-muted-foreground">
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
        <p className="text-xs text-muted-foreground">
          Tarif valable jusqu’à {formatHour(booking.expiresAt)}
        </p>
      )}
    </div>
  );
}

export function BookingSummary({ booking }: Readonly<{ booking: Booking }>) {
  const total = formatMoney(booking.total);
  return (
    <>
      <aside className="hidden space-y-4 rounded-xl border bg-card p-4 lg:sticky lg:top-24 lg:block">
        <p className="text-sm text-muted-foreground">Total pour tous les voyageurs</p>
        <p className="text-3xl font-bold">{total}</p>
        <SummaryBody booking={booking} />
      </aside>
      <details className="group sticky bottom-0 z-10 -mx-4 border-t bg-card shadow-lg sm:-mx-6 lg:hidden">
        <summary className="flex min-h-14 cursor-pointer items-center justify-between px-4 font-semibold transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring">
          <span>Total {total}</span>
          <ChevronUp
            aria-hidden
            className="size-5 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
          />
        </summary>
        <div className="max-h-[60vh] overflow-y-auto p-4">
          <SummaryBody booking={booking} />
        </div>
      </details>
    </>
  );
}
