import { Injectable } from '@nestjs/common';
import type { Money } from '../../../flights/domain/flight-offer';
import type { OfferDetail, OfferPassengerSlot } from '../../../flights/domain/offer-detail';
import type { BookedTraveller, BookingContact, NewBooking } from '../../domain/booking';

/** Builds the booking to store from what the service has checked. */
@Injectable()
export class NewBookingMapper {
  /**
   * Freezes the offer, its price, the contact and the travellers into a booking to store.
   *
   * @param offer The offer as read again from the supplier.
   * @param price What the customer pays, and the platform fee inside it, in the platform's currency.
   * @param contact Who to reach about the booking.
   * @param assigned Each traveller with the offer passenger slot they fill.
   * @returns {NewBooking} The booking to store.
   */
  toNewBooking(
    offer: OfferDetail,
    price: { total: Money; fee: Money },
    contact: BookingContact,
    assigned: Array<{ slot: OfferPassengerSlot; traveller: BookedTraveller }>,
  ): NewBooking {
    return {
      offerId: offer.id,
      expiresAt: new Date(offer.expiresAt),
      supplierBase: offer.base,
      supplierTax: offer.tax,
      supplierTotal: offer.supplierTotal,
      platformFee: price.fee,
      customerTotal: price.total,
      contact,
      travellers: assigned.map(({ slot, traveller }) => ({
        ...traveller,
        offerPassengerId: slot.id,
      })),
      slices: offer.slices,
    };
  }
}
