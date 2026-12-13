import type { CabinClass as PrismaCabinClass } from '@prisma/client';
import type { CabinClass } from '../../../../../flights/domain/search-criteria';

/** A `Record` over every cabin: adding one to `CabinClass` will not compile until it is mapped here. */
export const CABIN_TO_DB: Record<CabinClass, PrismaCabinClass> = {
  economy: 'ECONOMY',
  premium_economy: 'PREMIUM_ECONOMY',
  business: 'BUSINESS',
  first: 'FIRST',
};

export const CABIN_FROM_DB = Object.fromEntries(
  Object.entries(CABIN_TO_DB).map(([cabin, db]) => [db, cabin]),
) as Record<PrismaCabinClass, CabinClass>;
