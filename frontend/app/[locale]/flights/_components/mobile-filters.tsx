'use client';

import { useTranslations } from 'next-intl';
import { SlidersHorizontal, X } from 'lucide-react';
import type { FlightOffer } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { filterOffers } from '../_lib/sort-and-filter';
import { useResultView } from '../_lib/use-result-view';
import { ResultFilters } from './result-filters';

// Anchored to the bottom edge, rounded on top, full width: reachable with the thumb.
const SHEET =
  'top-auto bottom-0 left-0 max-h-[88dvh] max-w-none translate-x-0 translate-y-0 gap-0 overflow-y-auto rounded-b-none rounded-t-2xl p-0 sm:max-w-none';

export function MobileFilters({ offers }: Readonly<{ offers: FlightOffer[] }>) {
  const [view] = useResultView();
  const t = useTranslations('results');
  const common = useTranslations('common');
  const count = filterOffers(offers, view).length;

  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            className="h-12 w-full border-2 text-base font-semibold active:scale-[0.98] lg:hidden"
          />
        }
      >
        <SlidersHorizontal aria-hidden />
        {t('filters')}
      </DialogTrigger>
      <DialogContent showCloseButton={false} className={SHEET}>
        <div className="flex items-center justify-between border-b px-4 py-2">
          <DialogTitle className="text-lg font-semibold">{t('filters')}</DialogTitle>
          <DialogClose render={<Button variant="ghost" className="size-11" />}>
            <X aria-hidden />
            <span className="sr-only">{common('close')}</span>
          </DialogClose>
        </div>
        <div className="p-4">
          <ResultFilters offers={offers} />
        </div>
        <div className="sticky bottom-0 border-t bg-background p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <DialogClose
            render={<Button className="h-12 w-full text-base font-bold active:scale-[0.98]" />}
          >
            {t('show', { count })}
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
