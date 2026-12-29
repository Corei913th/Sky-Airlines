import { BOOKING_ERROR } from '@sky-airlines/contracts';
import { ConflictException } from '@nestjs/common';
import { customerPrice } from '../../flights/application/customer-price';
import type { BaggageService } from '../../flights/domain/baggage';
import { addMoney } from '../../shared/money/add-money';
import type { Money } from '../../shared/money/money';
import type { BookedBag } from '../domain/booking';

/**
 * Checks the bags asked for against what the airline currently sells, and prices them from that.
 *
 * @param options The options just read from the supplier.
 * @param requested Each chosen service with its quantity and the offer passenger slot it is for.
 * @param currency The supplier's currency for this offer.
 * @returns {BookedBag[]} One entry per request.
 * @throws {ConflictException} When a bag is not sold, is another passenger's, is over the maximum, is asked twice or is in another currency.
 */
export function pickBags(
  options: BaggageService[],
  requested: Array<{ offerPassengerId: string; serviceId: string; quantity: number }>,
  currency: string,
): BookedBag[] {
  // Deleting what is taken refuses the same service twice.
  const sold = new Map(options.map((option) => [option.serviceId, option]));
  return requested.map(({ offerPassengerId, serviceId, quantity }) => {
    const option = sold.get(serviceId);
    if (
      !option ||
      option.passengerId !== offerPassengerId ||
      option.price.currency !== currency ||
      quantity > option.maxQuantity
    ) {
      throw unavailable();
    }
    sold.delete(serviceId);
    const price = customerPrice(option.price).total;
    return {
      serviceId,
      offerPassengerId,
      segmentIds: option.segmentIds,
      type: option.type,
      maxWeightKg: option.maxWeightKg,
      quantity,
      supplierPrice: option.price,
      price,
      total: addMoney(price.currency, Array<Money>(quantity).fill(price)),
    };
  });
}

const unavailable = () =>
  new ConflictException({
    message: 'A chosen bag is no longer available',
    data: { code: BOOKING_ERROR.BAGGAGE_UNAVAILABLE },
  });
