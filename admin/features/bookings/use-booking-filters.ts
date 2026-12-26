'use client';

import { parseAsInteger, parseAsString, useQueryStates } from 'nuqs';
import { adminBookingsSchema } from '@sky-airlines/contracts';

const { from, to, destination } = adminBookingsSchema.shape;

export function useBookingFilters() {
  const [url, setUrl] = useQueryStates({
    from: parseAsString,
    to: parseAsString,
    destination: parseAsString,
    page: parseAsInteger,
  });

  return {
    filters: {
      from: from.safeParse(url.from ?? undefined).data,
      to: to.safeParse(url.to ?? undefined).data,
      destination: destination.safeParse(url.destination ?? undefined).data,
    },
    // A new filter starts again from the first page.
    setFilter: (next: { from?: string | null; to?: string | null; destination?: string | null }) =>
      setUrl({ ...next, page: null }),
  };
}
