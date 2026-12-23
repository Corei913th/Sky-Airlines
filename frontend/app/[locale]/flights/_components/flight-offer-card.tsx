'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Link } from '@/i18n/navigation';
import { ArrowRight, ChevronDown, Sparkles, Tag } from 'lucide-react';
import type { FlightOffer } from '@sky-airlines/contracts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatMoney } from '@/lib/format-money';
import { useDisplayAmount } from '@/hooks/use-display-amount';
import { ROUTES } from '@/constants/routes';
import { Expand } from './expand';
import { SliceDetails } from '@/components/flight/slice-details';
import { SliceRow } from '@/components/flight/slice-row';
import { SeatBadge } from '@/components/flight/seat-badge';

export function FlightOfferCard({
  offer,
  highlight,
}: Readonly<{ offer: FlightOffer; highlight?: string }>) {
  const [open, setOpen] = useState(false);
  const show = useDisplayAmount();
  const t = useTranslations('results');

  return (
    <article className="overflow-hidden rounded-xl border bg-card shadow-sm transition-shadow hover:shadow-md">
      <div className="grid gap-4 p-4 md:grid-cols-[1fr_12rem]">
        <div className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-base font-semibold">{offer.owner.name}</p>
            {highlight && (
              <Badge>
                <Sparkles aria-hidden />
                {highlight}
              </Badge>
            )}
            <SeatBadge offerId={offer.id} />
          </div>
          {offer.slices.map((slice) => (
            <SliceRow key={`${slice.origin}-${slice.departingAt}`} slice={slice} />
          ))}
        </div>
        <div className="flex flex-col gap-3 border-t pt-3 md:justify-center md:border-t-0 md:border-l md:pt-0 md:pl-4">
          <div className="md:text-right">
            <p className="text-2xl font-bold text-foreground">{formatMoney(show(offer.total))}</p>
            <p className="flex items-center gap-1 text-sm text-muted-foreground md:justify-end">
              <Tag aria-hidden className="size-4" />
              {t('total')}
            </p>
          </div>
          <Button
            className="h-12 w-full text-base font-bold active:scale-[0.98] motion-reduce:active:scale-100"
            nativeButton={false}
            render={<Link href={ROUTES.offer(offer.id)} />}
          >
            {t('choose')}
            <ArrowRight />
          </Button>
          <Button
            variant="ghost"
            className="h-11 w-full"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {t('itinerary')}
            <ChevronDown
              className={open ? 'rotate-180 transition-transform' : 'transition-transform'}
            />
          </Button>
        </div>
      </div>
      <Expand open={open}>
        <div className="grid gap-6 border-t p-4 md:grid-cols-2">
          {offer.slices.map((slice) => (
            <SliceDetails key={`${slice.origin}-${slice.departingAt}`} slice={slice} />
          ))}
        </div>
      </Expand>
    </article>
  );
}
