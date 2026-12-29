'use client';

import { AnimatePresence, motion } from 'framer-motion';
import type { Booking } from '@sky-airlines/contracts';
import { TripCard } from './trip-card';
import { TripsPager } from './trips-pager';

const PER_PAGE = 3;

type TripsListProps = Readonly<{
  bookings: Booking[];
  now: number;
  page: number;
  onPage: (page: number) => void;
}>;

export function TripsList({ bookings, now, page, onPage }: TripsListProps) {
  const pages = Math.ceil(bookings.length / PER_PAGE);
  // An old address, or a cancellation, can leave the page past the end.
  const shown = Math.min(Math.max(page, 1), pages);
  const change = (next: number) => {
    onPage(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <ul className="space-y-4">
        <AnimatePresence mode="popLayout" initial={false}>
          {bookings.slice((shown - 1) * PER_PAGE, shown * PER_PAGE).map((booking) => (
            <motion.li
              key={booking.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <TripCard booking={booking} now={now} />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {pages > 1 && <TripsPager page={shown} pages={pages} onChange={change} />}
    </>
  );
}
