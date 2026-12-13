-- CreateTable
CREATE TABLE "BookingReminder" (
    "id" TEXT NOT NULL,
    "sliceId" TEXT NOT NULL,
    "stage" TEXT NOT NULL,
    "sentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BookingReminder_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "BookingReminder_sliceId_stage_key" ON "BookingReminder"("sliceId", "stage");

-- AddForeignKey
ALTER TABLE "BookingReminder" ADD CONSTRAINT "BookingReminder_sliceId_fkey" FOREIGN KEY ("sliceId") REFERENCES "BookingSlice"("id") ON DELETE CASCADE ON UPDATE CASCADE;
