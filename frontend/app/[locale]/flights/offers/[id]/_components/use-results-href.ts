'use client';

import { useEffect, useState } from 'react';
import type { FlightOfferDetail } from '@sky-airlines/contracts';
import { ROUTES } from '@/constants/routes';
import { lastResults } from '../../../_lib/last-results';
import { searchUrl } from '../travellers/_lib/search-url';

export function useResultsHref(offer: FlightOfferDetail | undefined) {
  const [href, setHref] = useState<string>(ROUTES.flights);
  // Read after mounting: the tab's storage does not exist on the server.
  useEffect(() => {
    setHref(lastResults() ?? (offer ? searchUrl(offer) : ROUTES.flights));
  }, [offer]);
  return href;
}
