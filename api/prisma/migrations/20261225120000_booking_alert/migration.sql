-- CreateTable
CREATE TABLE "BookingAlert" (
    "id" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "todoCase" TEXT NOT NULL,
    "sentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BookingAlert_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "BookingAlert_bookingId_todoCase_key" ON "BookingAlert"("bookingId", "todoCase");

-- AddForeignKey
ALTER TABLE "BookingAlert" ADD CONSTRAINT "BookingAlert_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE CASCADE ON UPDATE CASCADE;
