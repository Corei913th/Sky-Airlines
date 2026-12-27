import { MobileMoneyOperator } from '@sky-airlines/contracts';
import { ENV } from '@/config/env';
import type { MobileMoneyPayer } from '../../domain/payment-gateway';
import { SANDBOX_KEY_PREFIX } from './mercypay-vocabulary';

// With a sandbox key, the configured test number of the operator replaces the payer's: the sandbox only knows its own.
export function chargedPhone({ operator, phone }: MobileMoneyPayer): string {
  const testNumber =
    operator === MobileMoneyOperator.MTN
      ? ENV.MERCYPAY_SANDBOX_MTN_PHONE
      : ENV.MERCYPAY_SANDBOX_ORANGE_PHONE;
  return (ENV.MERCYPAY_SECRET_KEY.startsWith(SANDBOX_KEY_PREFIX) && testNumber) || phone;
}
