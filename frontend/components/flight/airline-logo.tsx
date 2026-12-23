'use client';

import { useState } from 'react';
import type { Airline } from '@sky-airlines/contracts';
import { cn } from '@/lib/utils';

// A booking keeps the airline's code, not its logo: the supplier publishes one per code.
const LOGO_BY_CODE = 'https://assets.duffel.com/img/airlines/for-light-background/full-color-logo';

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();

export function AirlineLogo({
  airline,
  className,
}: Readonly<{ airline: Airline; className?: string }>) {
  const [failedUrl, setFailedUrl] = useState<string>();
  const source = airline.logoUrl ?? (airline.code && `${LOGO_BY_CODE}/${airline.code}.svg`);
  const url = source && source !== failedUrl ? source : undefined;

  return (
    <span
      role="img"
      aria-label={airline.name}
      title={airline.name}
      className={cn(
        'flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-lg border',
        url ? 'bg-white p-1' : 'bg-primary/10 text-xs font-semibold text-primary',
        className,
      )}
    >
      {url ? (
        // Duffel logos are remote SVGs, which next/image refuses by default.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt=""
          className="size-full object-contain"
          onError={() => setFailedUrl(url)}
        />
      ) : (
        initialsOf(airline.name)
      )}
    </span>
  );
}
