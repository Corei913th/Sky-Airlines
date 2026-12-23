import { customerPrice } from '../../flights/application/customer-price';
import { addMoney } from '../../shared/money/add-money';
import type { Money } from '../../shared/money/money';
import type { BookedSeat } from '../domain/booking';

/** The amounts of a booking: each seat is priced like a flight of its own, then added. */
export function bookingPrice(offerTotal: Money, seats: BookedSeat[]) {
  const flight = customerPrice(offerTotal);
  const priced = seats.map((seat) => customerPrice(seat.supplierPrice));
  const { currency } = flight.total;
  const supplierServices = addMoney(
    offerTotal.currency,
    seats.map((seat) => seat.supplierPrice),
  );
  return {
    total: addMoney(currency, [flight.total, ...priced.map((p) => p.total)]),
    fee: addMoney(currency, [flight.fee, ...priced.map((p) => p.fee)]),
    supplierServices,
    supplierTotal: addMoney(offerTotal.currency, [offerTotal, supplierServices]),
  };
}
