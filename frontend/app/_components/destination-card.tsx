'use client';

import { ArrowRight, MapPin, Plane } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Photo } from './photo';
import { useChooseDestination } from './use-choose-destination';

export interface Destination {
  code: string;
  slug: string;
  city: string;
  country: string;
  duration: string;
}

export function DestinationCard({ destination }: Readonly<{ destination: Destination }>) {
  const { code, slug, city, country, duration } = destination;
  const choose = useChooseDestination();

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-md transition duration-300 hover:shadow-2xl motion-safe:hover:-translate-y-2">
      <Photo
        src={`/photos/dest-${slug}.jpg`}
        alt={`${city}, ${country}`}
        sizes="288px"
        className="h-48 shrink-0"
      />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <h3 className="font-heading text-lg font-bold text-card-foreground">{city}</h3>
        <p className="flex items-center gap-1 text-sm text-primary">
          <MapPin className="h-4 w-4 shrink-0" />
          {country}
        </p>
        <p className="flex items-center gap-1 text-sm text-muted-foreground">
          <Plane className="h-4 w-4 shrink-0" />
          Environ {duration} de vol, hors escales
        </p>
        <Button
          variant="secondary"
          className="mt-auto h-12 w-full text-base font-semibold active:scale-[0.98] motion-reduce:active:scale-100"
          onClick={() => choose(code, city)}
        >
          Voir les vols
          <ArrowRight aria-hidden />
        </Button>
      </div>
    </article>
  );
}
