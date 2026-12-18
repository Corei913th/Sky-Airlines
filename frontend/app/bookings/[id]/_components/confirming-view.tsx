'use client';

import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { Booking } from '@sky-airlines/contracts';
import { BookingTrip } from './booking-trip';

const SLOW_AFTER_MS = 180_000;
const DOTS = [0, 1, 2];

export function ConfirmingView({ booking }: Readonly<{ booking: Booking }>) {
  const reduceMotion = useReducedMotion();
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="space-y-4 lg:space-y-6">
      <section
        role="status"
        className="space-y-3 rounded-xl border bg-card p-4 text-center shadow-sm sm:p-6"
      >
        <h1 className="text-2xl font-bold sm:text-3xl">Nous finalisons votre billet</h1>
        <div aria-hidden className="flex justify-center gap-2">
          {DOTS.map((dot) => (
            <motion.span
              key={dot}
              className="size-2.5 rounded-full bg-primary"
              animate={reduceMotion ? undefined : { opacity: [0.25, 1, 0.25] }}
              transition={{ duration: 1.2, repeat: Infinity, delay: dot * 0.2 }}
            />
          ))}
        </div>
        <p className="text-base text-foreground">Cette page se met à jour toute seule.</p>
        {slow && (
          <p className="text-base font-medium text-foreground">
            Cela prend plus de temps que prévu. Vous pouvez quitter cette page : retrouvez cette
            réservation dans Mes voyages.
          </p>
        )}
      </section>
      <BookingTrip booking={booking} />
    </div>
  );
}
