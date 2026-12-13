-- AlterTable
ALTER TABLE "Booking" ADD COLUMN     "duffelOfferId" TEXT,
ADD COLUMN     "expiresAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "BookingPassenger" ADD COLUMN     "duffelPassengerId" TEXT;

-- A user holds at most one PENDING booking per offer, so a double click cannot book twice.
-- Hand-written: Prisma cannot express a partial unique index (and ignores it when checking for drift).
CREATE UNIQUE INDEX "Booking_userId_duffelOfferId_pending_key"
  ON "Booking" ("userId", "duffelOfferId")
  WHERE "status" = 'PENDING' AND "duffelOfferId" IS NOT NULL;
