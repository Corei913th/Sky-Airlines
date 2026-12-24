import type { AdminBookingDetail } from '@sky-airlines/contracts';
import { BookingHero } from './booking-hero';
import { ExtrasCard } from './extras-card';
import { HistoryCard } from './history-card';
import { PaymentCard } from './payment-card';
import { TravellersCard } from './travellers-card';
import { TripCard } from './trip-card';

// Read from top to bottom: the verdict, then the flight and who flies, then the money and the past.
export function BookingSheet({ booking }: Readonly<{ booking: AdminBookingDetail }>) {
  return (
    <div className="space-y-4">
      <BookingHero booking={booking} />
      <div className="grid items-start gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <TripCard slices={booking.slices} />
          <PaymentCard booking={booking} />
        </div>
        <div className="space-y-4">
          <TravellersCard booking={booking} />
          {booking.services.length > 0 && <ExtrasCard services={booking.services} />}
          <HistoryCard booking={booking} />
        </div>
      </div>
    </div>
  );
}
