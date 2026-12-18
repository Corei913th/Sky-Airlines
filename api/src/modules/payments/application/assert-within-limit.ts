import { UnprocessableEntityException } from '@nestjs/common';
import type { Money, PayDto } from '@sky-airlines/contracts';
import { ENV } from '@/config/env';
import { currencyDigits } from '@/modules/shared/money/currency-digits';
import { toMinor } from '@/modules/shared/money/minor-units';

/**
 * Refuses a Mobile Money total above its ceiling, before the provider is asked anything. Cards have no ceiling of ours.
 *
 * @param total What the customer would pay.
 * @param method How they chose to pay.
 * @throws {UnprocessableEntityException} With `data.code` `AMOUNT_TOO_HIGH` and the ceiling in `data.max`.
 */
export function assertWithinLimit(total: Money, method: PayDto['method']): void {
  if (method !== 'MOBILE_MONEY') return;
  const digits = currencyDigits(total.currency);
  if (toMinor(total.amount, digits) <= toMinor(String(ENV.MOBILE_MONEY_MAX_AMOUNT), digits)) return;
  throw new UnprocessableEntityException({
    message: 'The amount is above the online payment limit',
    data: {
      code: 'AMOUNT_TOO_HIGH',
      max: { amount: String(ENV.MOBILE_MONEY_MAX_AMOUNT), currency: total.currency },
    },
  });
}
