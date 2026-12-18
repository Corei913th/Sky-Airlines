'use client';

import { useRouter } from 'next/navigation';
import { MotionConfig, motion } from 'framer-motion';
import { ArrowLeft, TimerOff } from 'lucide-react';
import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { useOffer } from '@/hooks/queries/flights/use-offer';
import { getFriendlyErrorMessage } from '@/lib/api-error';
import { DestinationBanner } from '@/components/flight/destination-banner';
import { LoadingFlights } from '../../../_components/loading-flights';
import { SliceDetails } from '@/components/flight/slice-details';
import { MobileActionBar } from './mobile-action-bar';
import { PricePanel } from './price-panel';

export function OfferReview({ id }: Readonly<{ id: string }>) {
  const router = useRouter();
  const { data: offer, isFetching, error, refetch } = useOffer(id);

  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto max-w-5xl space-y-4 px-4 pt-4 pb-28 sm:px-6 sm:pt-8 lg:pb-8">
        <Button variant="ghost" className="h-11 text-base" onClick={() => router.back()}>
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
            <Button className="h-11 font-semibold" onClick={() => void refetch()}>
              Réessayer
            </Button>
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
              <PageHeader
                title={`Votre vol avec ${offer.owner.name}`}
                description="Vérifiez les horaires et le prix avant de continuer."
              />
              {offer.slices.map((slice) => (
                <div
                  key={`${slice.origin}-${slice.departingAt}`}
                  className="rounded-xl border bg-card p-4 shadow-sm"
                >
                  <SliceDetails slice={slice} />
                </div>
              ))}
            </section>
            <PricePanel offer={offer} />
          </motion.div>
        )}
        {offer && <MobileActionBar offer={offer} />}
      </div>
    </MotionConfig>
  );
}
