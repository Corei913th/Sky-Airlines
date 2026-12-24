import type { AdminBookingDetail } from '@sky-airlines/contracts';
import { ExtrasCard } from './extras-card';
import { HistoryCard } from './history-card';
import { PaymentCard } from './payment-card';
import { TravellersCard } from './travellers-card';
import { TripCard } from './trip-card';

export function BookingSheet({ booking }: Readonly<{ booking: AdminBookingDetail }>) {
  return (
    <div className="grid items-start gap-4 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        <TripCard slices={booking.slices} />
        <PaymentCard booking={booking} />
      </div>
      <div className="space-y-4">
        <TravellersCard booking={booking} />
        <ExtrasCard services={booking.services} />
        <HistoryCard booking={booking} />
      </div>
    </div>
  );
}
