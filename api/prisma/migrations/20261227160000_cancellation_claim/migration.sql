-- Set while the airline is being asked to confirm a cancellation.
ALTER TABLE "BookingCancellation" ADD COLUMN "claimedAt" TIMESTAMP(3);
