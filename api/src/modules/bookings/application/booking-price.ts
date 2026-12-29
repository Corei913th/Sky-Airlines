import { customerPrice } from '../../flights/application/customer-price';
import { addMoney } from '../../shared/money/add-money';
import type { Money } from '../../shared/money/money';
import type { BookedBag, BookedSeat } from '../domain/booking';

/** The amounts of a booking: each seat and each bag is priced like a flight of its own, then added. */
export function bookingPrice(offerTotal: Money, seats: BookedSeat[], bags: BookedBag[]) {
  const services = [
    ...seats.map((seat) => seat.supplierPrice),
    ...bags.flatMap((bag) => Array<Money>(bag.quantity).fill(bag.supplierPrice)),
  ];
  const flight = customerPrice(offerTotal);
  const priced = services.map((price) => customerPrice(price));
  const { currency } = flight.total;
  const supplierServices = addMoney(offerTotal.currency, services);
  return {
    total: addMoney(currency, [flight.total, ...priced.map((p) => p.total)]),
    fee: addMoney(currency, [flight.fee, ...priced.map((p) => p.fee)]),
    supplierServices,
    supplierTotal: addMoney(offerTotal.currency, [offerTotal, supplierServices]),
  };
}
