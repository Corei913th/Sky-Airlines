-- AlterTable
ALTER TABLE "Booking" ADD COLUMN     "requestedOfferId" TEXT;

UPDATE "Booking" SET "requestedOfferId" = "duffelOfferId";

-- Each booking now orders an offer of its own, so the double-click guard is on the offer the customer chose.
-- Hand-written: Prisma cannot express a partial unique index (and ignores it when checking for drift).
DROP INDEX "Booking_userId_duffelOfferId_pending_key";

CREATE UNIQUE INDEX "Booking_userId_requestedOfferId_pending_key"
  ON "Booking" ("userId", "requestedOfferId")
  WHERE "status" = 'PENDING' AND "requestedOfferId" IS NOT NULL;
