import { ENV } from '@/config/env';
import { convertCurrency } from '@/modules/shared/money/convert-currency';
import { currencyDigits } from '@/modules/shared/money/currency-digits';
import { fromMinor, toMinor } from '@/modules/shared/money/minor-units';
import type { Money } from '@/modules/shared/money/money';
import { addPlatformFee } from './platform-fee';

/**
 * What the customer pays for a supplier price: converted into the platform's currency first, then the platform fee added.
 *
 * @param supplierTotal The price the supplier charges, in its own currency.
 * @returns The customer's total and the platform fee inside it, both in the platform's currency.
 * @throws {Error} When no rate is known between the supplier's currency and the platform's.
 */
export function customerPrice(supplierTotal: Money): { total: Money; fee: Money } {
  const converted = convertCurrency(supplierTotal, ENV.PLATFORM_CURRENCY);
  const total = addPlatformFee(converted, ENV.PLATFORM_FEE_PERCENT);
  const digits = currencyDigits(total.currency);

  return {
    total,
    fee: {
      currency: total.currency,
      amount: fromMinor(toMinor(total.amount, digits) - toMinor(converted.amount, digits), digits),
    },
  };
}
