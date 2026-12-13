-- CreateTable
CREATE TABLE "DuffelWebhookEvent" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "bookingId" TEXT,
    "payload" JSONB NOT NULL,
    "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DuffelWebhookEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "DuffelWebhookEvent_eventId_key" ON "DuffelWebhookEvent"("eventId");

-- CreateIndex
CREATE INDEX "DuffelWebhookEvent_bookingId_idx" ON "DuffelWebhookEvent"("bookingId");

-- AddForeignKey
ALTER TABLE "DuffelWebhookEvent" ADD CONSTRAINT "DuffelWebhookEvent_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE SET NULL ON UPDATE CASCADE;
