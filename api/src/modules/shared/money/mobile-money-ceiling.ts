import { ENV } from '@/config/env';
import { fitsMobileMoney } from './fits-mobile-money';
import type { Money } from './money';

/**
 * The ceiling a total goes over, so that Mobile Money is not offered for it.
 *
 * @param total What the customer would pay, in the platform's currency.
 * @returns {Money | null} The ceiling, or `null` when Mobile Money can carry the total.
 */
export function mobileMoneyCeiling(total: Money): Money | null {
  if (fitsMobileMoney(total)) return null;
  return { amount: String(ENV.MOBILE_MONEY_MAX_AMOUNT), currency: total.currency };
}
