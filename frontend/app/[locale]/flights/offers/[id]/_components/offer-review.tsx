'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { MotionConfig, motion } from 'framer-motion';
import { ArrowLeft, TimerOff } from 'lucide-react';
import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { useOffer } from '@/hooks/queries/flights/use-offer';
import { getFriendlyErrorMessage } from '@/lib/api-error';
import { DestinationBanner } from '@/components/flight/destination-banner';
import { LoadingFlights } from '../../../_components/loading-flights';
import { SeatBadge } from '@/components/flight/seat-badge';
import { SliceDetails } from '@/components/flight/slice-details';
import { MobileActionBar } from './mobile-action-bar';
import { PricePanel } from './price-panel';
import { useResultsHref } from './use-results-href';

export function OfferReview({ id }: Readonly<{ id: string }>) {
  const t = useTranslations('offer');
  const common = useTranslations('common');
  const { data: offer, isFetching, error, refetch } = useOffer(id);
  const resultsHref = useResultsHref(offer);

  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto max-w-5xl space-y-4 px-4 pt-4 pb-28 sm:px-6 sm:pt-8 lg:pb-8">
        <Button
          variant="ghost"
          className="h-12 text-base"
          nativeButton={false}
          render={<Link href={resultsHref} />}
        >
          <ArrowLeft />
          {common('backToResults')}
        </Button>

        {isFetching && !offer && <LoadingFlights message={t('checking')} rows={2} />}

        {error && !isFetching && (
          <EmptyState
            icon={TimerOff}
            title={t('gone')}
            description={getFriendlyErrorMessage(error, 'failed.offer')}
          >
            <Button className="h-12 font-semibold" onClick={() => void refetch()}>
              {common('retry')}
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
                title={t('with', { airline: offer.owner.name })}
                description={t('check')}
              />
              <SeatBadge offerId={offer.id} />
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
