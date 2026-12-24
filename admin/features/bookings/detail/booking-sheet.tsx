import type { AdminBookingDetail } from '@sky-airlines/contracts';
import { BookingHero } from './booking-hero';
import { BookingTabs } from './booking-tabs';

// The verdict stays on top; the tabs hold the rest.
export function BookingSheet({ booking }: Readonly<{ booking: AdminBookingDetail }>) {
  return (
    <div className="space-y-4">
      <BookingHero booking={booking} />
      <BookingTabs booking={booking} />
    </div>
  );
}
