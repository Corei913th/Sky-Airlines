import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import type { Booking } from '@sky-airlines/contracts';
import { CopyReference } from './copy-reference';
import { TicketButton } from './ticket-button';

export function ConfirmedHero({ booking }: Readonly<{ booking: Booking }>) {
  const t = useTranslations('booking');
  return (
    <section
      role="status"
      className="space-y-4 rounded-xl border border-green-600/30 bg-green-50 p-4 text-center shadow-sm sm:p-6 dark:border-green-500/30 dark:bg-green-500/10"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        <CheckCircle2 aria-hidden className="mx-auto size-16 text-green-600 dark:text-green-400" />
      </motion.div>
      <h1 className="text-2xl font-bold text-green-900 sm:text-3xl dark:text-green-100">
        {t('confirmed')}
      </h1>
      {booking.reference && (
        <div className="space-y-2 rounded-xl border bg-card p-4">
          <p className="break-all font-mono text-4xl font-bold tracking-widest">
            {booking.reference}
          </p>
          <CopyReference reference={booking.reference} />
        </div>
      )}
      <p className="text-base text-foreground">{t('sentByEmail')}</p>
      <div className="mx-auto hidden max-w-sm lg:block">
        <TicketButton bookingId={booking.id} />
      </div>
    </section>
  );
}
