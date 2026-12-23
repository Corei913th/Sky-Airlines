import { Injectable } from '@nestjs/common';
import type { NewFlightOrder } from '../../../flights/domain/flight-order';
import type { BookingToConfirm } from '../../domain/booking';
import { ageOn } from '../age-on';

/** Turns a booking to confirm into the order to place with the supplier. */
@Injectable()
export class FlightOrderMapper {
  /**
   * Builds the order. Ages are counted on the last flight, as when the travellers were matched with the offer: adults are
   * 18 or more, infants under 2, and each adult, in order, takes the next infant.
   *
   * @param booking The booking to place an order for.
   * @returns {NewFlightOrder} The order, paid the supplier's price.
   */
  toNewOrder(booking: BookingToConfirm): NewFlightOrder {
    const lastDeparture = booking.slices[booking.slices.length - 1].departingAt.slice(0, 10);
    const ages = (dateOfBirth: string) => ageOn(dateOfBirth, lastDeparture);
    const infants = booking.travellers
      .filter((t) => ages(t.dateOfBirth) < 2)
      .map((t) => t.offerPassengerId);

    return {
      bookingId: booking.id,
      offerId: booking.offerId,
      total: booking.supplierTotal,
      serviceIds: booking.serviceIds,
      passengers: booking.travellers.map((t) => ({
        ...t,
        infantOfferPassengerId: ages(t.dateOfBirth) >= 18 ? infants.shift() : undefined,
        email: booking.contact.email,
        phone: booking.contact.phone,
      })),
    };
  }
}
