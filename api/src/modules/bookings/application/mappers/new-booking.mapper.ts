import { Injectable } from '@nestjs/common';
import type { Money } from '../../../flights/domain/flight-offer';
import type { OfferDetail, OfferPassengerSlot } from '../../../flights/domain/offer-detail';
import type {
  BookedBag,
  BookedSeat,
  BookedTraveller,
  BookingContact,
  NewBooking,
} from '../../domain/booking';

/** Builds the booking to store from what the service has checked. */
@Injectable()
export class NewBookingMapper {
  /**
   * Freezes the offer, its price, the contact and the travellers into a booking to store.
   *
   * @param requestedOfferId The offer the customer chose.
   * @param offer The booking's own offer for the same flights, which will be ordered.
   * @param price What the customer pays with the platform fee inside it, and what the supplier is paid.
   * @param contact Who to reach about the booking.
   * @param assigned Each traveller with the offer passenger slot they fill.
   * @param seats The seats checked against the airline's maps.
   * @param bags The bags checked against what the airline sells.
   * @returns {NewBooking} The booking to store.
   */
  toNewBooking(
    requestedOfferId: string,
    offer: OfferDetail,
    price: { total: Money; fee: Money; supplierTotal: Money; supplierServices: Money },
    contact: BookingContact,
    assigned: Array<{ slot: OfferPassengerSlot; traveller: BookedTraveller }>,
    seats: BookedSeat[],
    bags: BookedBag[],
  ): NewBooking {
    return {
      requestedOfferId,
      offerId: offer.id,
      expiresAt: new Date(offer.expiresAt),
      supplierBase: offer.base,
      supplierTax: offer.tax,
      supplierServices: price.supplierServices,
      supplierTotal: price.supplierTotal,
      platformFee: price.fee,
      customerTotal: price.total,
      contact,
      travellers: assigned.map(({ slot, traveller }) => ({
        ...traveller,
        offerPassengerId: slot.id,
      })),
      slices: offer.slices,
      seats,
      bags,
    };
  }
}
