'use client';

import { useRef } from 'react';
import { motion } from 'framer-motion';
import { SearchX } from 'lucide-react';
import type { FlightOffer } from '@sky-airlines/contracts';
import { EmptyState } from '@/components/empty-state';
import { Button } from '@/components/ui/button';
import { filterOffers, sortOffers } from '../_lib/sort-and-filter';
import { useResultView } from '../_lib/use-result-view';
import { FlightOfferCard } from './flight-offer-card';
import { Pagination } from './pagination';
import { PageStepper } from './page-stepper';
import { SortTabs } from './sort-tabs';

const PAGE_SIZE = 10;

export function OfferList({ offers }: Readonly<{ offers: FlightOffer[] }>) {
  const [view, setView] = useResultView();
  const top = useRef<HTMLDivElement>(null);
  const matching = filterOffers(offers, view);

  if (matching.length === 0) {
    return (
      <EmptyState
        icon={SearchX}
        title="Aucun vol avec ces filtres"
        description={`${offers.length} vols correspondent à votre recherche.`}
      >
        <Button
          className="h-12"
          onClick={() =>
            void setView({ maxStops: null, airlines: null, periods: null, mobileMoney: null })
          }
        >
          Retirer les filtres
        </Button>
      </EmptyState>
    );
  }

  const sorted = sortOffers(matching, view.sort);
  const highlights = {
    [sortOffers(matching, 'duration')[0].id]: 'Plus rapide',
    [sortOffers(matching, 'price')[0].id]: 'Moins cher',
  };

  const pageCount = Math.ceil(sorted.length / PAGE_SIZE);
  const page = Math.min(Math.max(view.page, 1), pageCount);

  function goTo(next: number) {
    void setView({ page: next });
    top.current?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div ref={top} className="scroll-mt-44 space-y-3">
      <SortTabs offers={matching} value={view.sort} onChange={(sort) => void setView({ sort })} />
      <div className="flex min-h-8 flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium text-foreground" role="status">
          {matching.length} vol{matching.length > 1 ? 's' : ''}
        </p>
        {pageCount > 1 && <PageStepper page={page} count={pageCount} onChange={goTo} />}
      </div>
      {sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((offer, index) => (
        <motion.div
          key={offer.id}
          layout="position"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0, transition: { delay: index * 0.03 } }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        >
          <FlightOfferCard offer={offer} highlight={highlights[offer.id]} />
        </motion.div>
      ))}
      {pageCount > 1 && <Pagination page={page} count={pageCount} onChange={goTo} />}
    </div>
  );
}
