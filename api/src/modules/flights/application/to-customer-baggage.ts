import { MAX_BAG_QUANTITY, type OfferBaggage } from '@sky-airlines/contracts';
import type { SupplierBaggage } from '../domain/baggage';
import { customerPrice } from './customer-price';

export function toCustomerBaggage({ included, options }: SupplierBaggage): OfferBaggage {
  return {
    included,
    options: options.map(({ price, ...option }) => ({
      ...option,
      maxQuantity: Math.min(option.maxQuantity, MAX_BAG_QUANTITY),
      total: customerPrice(price).total,
    })),
  };
}
