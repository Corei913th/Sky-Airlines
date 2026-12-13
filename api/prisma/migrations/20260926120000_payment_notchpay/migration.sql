-- AlterEnum
ALTER TYPE "PaymentProvider" ADD VALUE 'NOTCHPAY';

-- One live attempt per payment: a second one is refused by the database, whatever the timing of the requests.
CREATE UNIQUE INDEX "PaymentAttempt_one_live_per_payment"
  ON "PaymentAttempt" ("paymentId")
  WHERE "status" IN ('PENDING', 'PROCESSING', 'REQUIRES_ACTION');
