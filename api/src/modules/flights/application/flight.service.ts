import { createHash } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { ReadThroughCache } from '@/infrastructure/redis/read-through.cache';
import type { FlightOffer } from '../domain/flight-offer';
import { FlightSupplier } from '../domain/flight-supplier';
import type { FlightSearchCriteria } from '../domain/search-criteria';
import { customerPrice } from './customer-price';

// Prices move and offers expire: five minutes keeps identical searches off the supplier without going stale.
const SEARCH_TTL_SECONDS = 5 * 60;
const PLACES_TTL_SECONDS = 24 * 60 * 60;
const MAX_OFFERS = 50;

@Injectable()
export class FlightService {
  constructor(
    private readonly supplier: FlightSupplier,
    private readonly cache: ReadThroughCache,
  ) {}

  // The cache keeps the supplier price, so a new fee or rate needs no new search; conversion and fee are
  // proportional, so sorting by supplier price also sorts by customer price.
  async search(criteria: FlightSearchCriteria) {
    const offers = await this.cache.remember(searchKey(criteria), SEARCH_TTL_SECONDS, async () =>
      cheapest(await this.supplier.search(criteria)),
    );

    return offers.map(({ supplierTotal, ...offer }: FlightOffer) => ({
      ...offer,
      total: customerPrice(supplierTotal).total,
    }));
  }

  // Never cached: the traveller is about to commit to this price.
  async getOffer(id: string) {
    const offer = await this.supplier.getOffer(id);
    return {
      id: offer.id,
      owner: offer.owner,
      expiresAt: offer.expiresAt,
      slices: offer.slices,
      passengers: offer.passengers,
      identityDocumentsRequired: offer.identityDocumentsRequired,
      total: customerPrice(offer.supplierTotal).total,
    };
  }

  suggestPlaces(query: string) {
    const normalized = query.trim().toLowerCase();
    return this.cache.remember(`flights:places:${normalized}`, PLACES_TTL_SECONDS, () =>
      this.supplier.suggestPlaces(normalized),
    );
  }
}

// A business round trip returns over a thousand offers (1.7 MB): keep what a traveller will look at.
function cheapest(offers: FlightOffer[]): FlightOffer[] {
  return [...offers]
    .sort((a, b) => Number(a.supplierTotal.amount) - Number(b.supplierTotal.amount))
    .slice(0, MAX_OFFERS);
}

// Same trip, same key: the order of the children's ages must not matter.
function searchKey(c: FlightSearchCriteria): string {
  const canonical = JSON.stringify([
    c.origin,
    c.destination,
    c.departureDate,
    c.returnDate ?? null,
    c.adults,
    [...c.childAges].sort((a, b) => a - b),
    c.cabinClass,
    c.maxConnections ?? null,
  ]);
  return `flights:search:${createHash('sha256').update(canonical).digest('hex')}`;
}
