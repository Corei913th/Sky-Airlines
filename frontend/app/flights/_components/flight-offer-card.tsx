'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronDown, Tag } from 'lucide-react';
import type { FlightOffer } from '@sky-airlines/contracts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatMoney } from '@/lib/format-money';
import { ROUTES } from '@/constants/routes';
import { Expand } from './expand';
import { SliceDetails } from './slice-details';
import { SliceRow } from './slice-row';

export function FlightOfferCard({
  offer,
  highlight,
}: Readonly<{ offer: FlightOffer; highlight?: string }>) {
  const [open, setOpen] = useState(false);

  return (
    <article className="rounded-xl border bg-card transition-shadow hover:shadow-md">
      <div className="grid gap-4 p-4 md:grid-cols-[1fr_12rem]">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <p className="text-sm font-medium">{offer.owner.name}</p>
            {highlight && <Badge>{highlight}</Badge>}
          </div>
          {offer.slices.map((slice) => (
            <SliceRow key={`${slice.origin}-${slice.departingAt}`} slice={slice} />
          ))}
        </div>
        <div className="flex items-end justify-between gap-2 border-t pt-3 md:flex-col md:justify-center md:border-t-0 md:border-l md:pt-0 md:pl-4">
          <div className="md:text-right">
            <p className="text-2xl font-bold">{formatMoney(offer.total)}</p>
            <p className="flex items-center gap-1 text-xs text-muted-foreground md:justify-end">
              <Tag aria-hidden className="size-3" />
              Total, frais inclus
            </p>
          </div>
          <Button
            className="bg-blue-950 text-white hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500"
            nativeButton={false}
            render={<Link href={ROUTES.offer(offer.id)} />}
          >
            Choisir
            <ArrowRight />
          </Button>
          <Button variant="ghost" size="sm" aria-expanded={open} onClick={() => setOpen(!open)}>
            Itinéraire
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
