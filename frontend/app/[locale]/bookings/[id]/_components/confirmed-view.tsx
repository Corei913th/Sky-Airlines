'use client';

import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { StickyActionBar } from '@/components/sticky-action-bar';
import { ROUTES } from '@/constants/routes';
import type { Booking } from '@sky-airlines/contracts';
import { formatMoney } from '@/lib/format-money';
import { useDisplayAmount } from '@/hooks/use-display-amount';
import { BookingTrip } from './booking-trip';
import { ConfirmedHero } from './confirmed-hero';
import { DebitNotice } from './debit-notice';
import { TicketButton } from './ticket-button';

export function ConfirmedView({ booking }: Readonly<{ booking: Booking }>) {
  const show = useDisplayAmount();
  return (
    <div className="space-y-4 pb-24 lg:space-y-6 lg:pb-0">
      <ConfirmedHero booking={booking} />
      <div className="grid grid-cols-2 gap-2">
        <Button
          variant="outline"
          className="h-12 text-base"
          nativeButton={false}
          render={<Link href={ROUTES.bookings} />}
        >
          Mes voyages
        </Button>
        <Button
          variant="outline"
          className="h-12 text-base"
          nativeButton={false}
          render={<Link href={ROUTES.flights} />}
        >
          Nouvelle recherche
        </Button>
      </div>
      <BookingTrip booking={booking} />
      <section className="space-y-2 rounded-xl border bg-card p-4 text-sm shadow-sm">
        <h2 className="text-lg font-semibold">Voyageurs</h2>
        <ul className="space-y-1 text-base">
          {booking.travellers.map((traveller) => (
            <li key={`${traveller.firstName}-${traveller.lastName}-${traveller.dateOfBirth}`}>
              {traveller.firstName} {traveller.lastName}
            </li>
          ))}
        </ul>
        <p className="border-t pt-2 text-2xl font-bold">
          Total : {formatMoney(show(booking.total))}
        </p>
        <DebitNotice total={booking.total} />
      </section>
      <StickyActionBar className="lg:hidden">
        <TicketButton bookingId={booking.id} />
      </StickyActionBar>
    </div>
  );
}
