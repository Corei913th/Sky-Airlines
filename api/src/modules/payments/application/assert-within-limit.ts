import { UnprocessableEntityException } from '@nestjs/common';
import { PaymentMethod, type Money, type PayDto } from '@sky-airlines/contracts';
import { ENV } from '@/config/env';
import { fitsMobileMoney } from '@/modules/shared/money/fits-mobile-money';

/**
 * Refuses a Mobile Money total above its ceiling, before the provider is asked anything. Cards have no ceiling of ours.
 *
 * @param total What the customer would pay.
 * @param method How they chose to pay.
 * @throws {UnprocessableEntityException} With `data.code` `AMOUNT_TOO_HIGH` and the ceiling in `data.max`.
 */
export function assertWithinLimit(total: Money, method: PayDto['method']): void {
  if (method !== PaymentMethod.MOBILE_MONEY || fitsMobileMoney(total)) return;
  throw new UnprocessableEntityException({
    message: 'The amount is above the online payment limit',
    data: {
      code: 'AMOUNT_TOO_HIGH',
      max: { amount: String(ENV.MOBILE_MONEY_MAX_AMOUNT), currency: total.currency },
    },
  });
}
