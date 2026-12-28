import { BOOKING_ERROR } from '@sky-airlines/contracts';
import { GoneException, Injectable } from '@nestjs/common';
import { AbstractRedisService } from '@/infrastructure/redis/abstracts/redis-service';
import type { FlightOffer } from '../../flights/domain/flight-offer';
import { FlightSupplier } from '../../flights/domain/flight-supplier';
import type { OfferDetail } from '../../flights/domain/offer-detail';
import { pickBags } from './pick-bags';
import { pickSeats } from './pick-seats';
import { sameFlights } from './same-flights';
import { searchOf } from './search-of-offer';
import { translateBags, type BagRequest } from './translate-bags';
import { translateSeats } from './translate-seats';

// Long enough to read a new price and accept it.
const COPY_TTL_SECONDS = 5 * 60;

@Injectable()
export class BookingOfferService {
  constructor(
    private readonly supplier: FlightSupplier,
    private readonly redis: AbstractRedisService,
  ) {}

  read(offerId: string): Promise<OfferDetail> {
    return this.supplier.getOffer(offerId);
  }

  // The supplier sells one order per search, and a search is shared by everyone it was cached for:
  // each booking gets an offer of its own, before the customer is asked to pay. It is kept until the booking is
  // stored: another search may give another price, and the one just shown could never be accepted.
  async ownCopy(userId: string, chosen: OfferDetail): Promise<OfferDetail> {
    const key = copyKey(userId, chosen.id);
    const kept = await this.redis.get(key).catch(() => null);
    if (kept) return this.supplier.getOffer(kept);

    const offers = await this.supplier.search(searchOf(chosen));
    // Two fares the supplier does not tell apart: the price the customer saw picks the right one.
    const price = Number(chosen.supplierTotal.amount);
    const distance = (offer: FlightOffer) => Math.abs(Number(offer.supplierTotal.amount) - price);
    const [closest] = offers
      .filter((offer) => sameFlights(offer, chosen))
      .sort((a, b) => distance(a) - distance(b));
    if (!closest) {
      throw new GoneException({
        message: 'This offer is no longer available',
        data: { code: BOOKING_ERROR.OFFER_GONE },
      });
    }
    await this.redis.set(key, closest.id, COPY_TTL_SECONDS).catch(() => undefined);
    return this.supplier.getOffer(closest.id);
  }

  // A stored booking owns its copy: the next one of the same offer needs another search.
  async release(userId: string, chosenOfferId: string): Promise<void> {
    await this.redis.del(copyKey(userId, chosenOfferId)).catch(() => undefined);
  }

  async seats(
    chosen: OfferDetail,
    copy: OfferDetail,
    requested: Array<{ offerPassengerId: string; serviceId: string }>,
  ) {
    if (requested.length === 0) return [];
    const [chosenMaps, maps] = await Promise.all([
      this.supplier.getSeatMaps(chosen.id),
      this.supplier.getSeatMaps(copy.id),
    ]);
    const translated = translateSeats(
      { offer: chosen, maps: chosenMaps },
      { offer: copy, maps },
      requested,
    );
    return pickSeats(maps, translated, copy.supplierTotal.currency);
  }

  async bags(chosen: OfferDetail, copy: OfferDetail, requested: BagRequest[]) {
    if (requested.length === 0) return [];
    const [chosenBags, bags] = await Promise.all([
      this.supplier.getBaggage(chosen.id),
      this.supplier.getBaggage(copy.id),
    ]);
    const translated = translateBags(
      { offer: chosen, options: chosenBags.options },
      { offer: copy, options: bags.options },
      requested,
    );
    return pickBags(bags.options, translated, copy.supplierTotal.currency);
  }
}

const copyKey = (userId: string, offerId: string) => `booking:copy:${userId}:${offerId}`;
