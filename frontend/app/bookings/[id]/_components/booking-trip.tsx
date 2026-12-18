import type { Booking } from '@sky-airlines/contracts';
import { DestinationBanner } from '@/components/flight/destination-banner';
import { SliceDetails } from '@/components/flight/slice-details';

export function BookingTrip({ booking }: Readonly<{ booking: Booking }>) {
  return (
    <div className="space-y-4 text-left">
      <DestinationBanner slices={booking.slices} />
      {booking.slices.map((slice) => (
        <div
          key={`${slice.origin}-${slice.departingAt}`}
          className="rounded-xl border bg-card p-4 shadow-sm"
        >
          <SliceDetails slice={slice} />
        </div>
      ))}
    </div>
  );
}
