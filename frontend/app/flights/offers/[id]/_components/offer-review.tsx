'use client';

import { useRouter } from 'next/navigation';
import { MotionConfig, motion } from 'framer-motion';
import { ArrowLeft, TimerOff } from 'lucide-react';
import { EmptyState } from '@/components/empty-state';
import { Button } from '@/components/ui/button';
import { useOffer } from '@/hooks/queries/flights/use-offer';
import { getFriendlyErrorMessage } from '@/lib/api-error';
import { DestinationBanner } from '../../../_components/destination-banner';
import { LoadingFlights } from '../../../_components/loading-flights';
import { SliceDetails } from '../../../_components/slice-details';
import { PricePanel } from './price-panel';

export function OfferReview({ id }: Readonly<{ id: string }>) {
  const router = useRouter();
  const { data: offer, isFetching, error, refetch } = useOffer(id);

  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto max-w-5xl space-y-4 px-4 py-8 sm:px-6">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft />
          Retour aux résultats
        </Button>

        {isFetching && !offer && <LoadingFlights message="Nous vérifions le tarif…" rows={2} />}

        {error && !isFetching && (
          <EmptyState
            icon={TimerOff}
            title="Cette offre n’est plus disponible"
            description={getFriendlyErrorMessage(
              error,
              'Les tarifs changent vite : relancez la recherche.',
            )}
          >
            <Button onClick={() => void refetch()}>Réessayer</Button>
          </EmptyState>
        )}

        {offer && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]"
          >
            <section className="space-y-4">
              <DestinationBanner slices={offer.slices} />
              <h1 className="text-2xl font-bold">Votre vol avec {offer.owner.name}</h1>
              {offer.slices.map((slice) => (
                <div
                  key={`${slice.origin}-${slice.departingAt}`}
                  className="rounded-xl border bg-card p-4"
                >
                  <SliceDetails slice={slice} />
                </div>
              ))}
            </section>
            <PricePanel offer={offer} />
          </motion.div>
        )}
      </div>
    </MotionConfig>
  );
}
