import type { PaymentAttempt, Prisma } from '@prisma/client';
import type { AdminPayment } from '@sky-airlines/contracts';
import { currencyDigits } from '@/modules/shared/money/currency-digits';

export const money = (amount: Prisma.Decimal, currency: string) => ({
  amount: amount.toFixed(currencyDigits(currency)),
  currency,
});

export const toAdminPayment = (attempt: PaymentAttempt): AdminPayment => ({
  reference: attempt.attemptReference,
  providerReference: attempt.providerTransactionId,
  provider: attempt.provider,
  method: attempt.method,
  status: attempt.status,
  amount: money(attempt.amount, attempt.currency),
  failureCode: attempt.failureCode,
  createdAt: attempt.createdAt.toISOString(),
});
