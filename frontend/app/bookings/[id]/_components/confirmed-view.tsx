'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { CheckCircle2, Download, Loader2 } from 'lucide-react';
import type { Booking } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import { useDownloadTicket } from '@/hooks/queries/bookings/use-download-ticket';
import { formatMoney } from '@/lib/format-money';
import { BookingTrip } from './booking-trip';
import { CopyReference } from './copy-reference';

export function ConfirmedView({ booking }: Readonly<{ booking: Booking }>) {
  const { mutate, isPending } = useDownloadTicket();

  return (
    <div className="space-y-6">
      <section role="status" className="space-y-3 rounded-xl border bg-card p-6 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        >
          <CheckCircle2
            aria-hidden
            className="mx-auto size-12 text-green-600 dark:text-green-500"
          />
        </motion.div>
        <h1 className="text-2xl font-bold">Réservation confirmée</h1>
        {booking.reference && (
          <div className="flex flex-wrap items-center justify-center gap-3">
            <p className="font-mono text-3xl font-bold tracking-widest">{booking.reference}</p>
            <CopyReference reference={booking.reference} />
          </div>
        )}
        <p className="text-sm text-muted-foreground">Votre billet vous est envoyé par e-mail.</p>
        <div className="mx-auto flex max-w-sm flex-col gap-2">
          <Button className="min-h-11" onClick={() => mutate(booking.id)} disabled={isPending}>
            {isPending ? (
              <Loader2 aria-hidden className="animate-spin" />
            ) : (
              <Download aria-hidden />
            )}
            Télécharger le billet (PDF)
          </Button>
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              className="min-h-11"
              nativeButton={false}
              render={<Link href={ROUTES.bookings} />}
            >
              Mes voyages
            </Button>
            <Button
              variant="outline"
              className="min-h-11"
              nativeButton={false}
              render={<Link href={ROUTES.flights} />}
            >
              Nouvelle recherche
            </Button>
          </div>
        </div>
      </section>
      <BookingTrip booking={booking} />
      <section className="space-y-2 rounded-xl border bg-card p-4 text-sm">
        <h2 className="font-semibold">Voyageurs</h2>
        <ul className="space-y-1">
          {booking.travellers.map((traveller) => (
            <li key={`${traveller.firstName}-${traveller.lastName}-${traveller.dateOfBirth}`}>
              {traveller.firstName} {traveller.lastName}
            </li>
          ))}
        </ul>
        <p className="border-t pt-2 font-semibold">Total : {formatMoney(booking.total)}</p>
      </section>
    </div>
  );
}
