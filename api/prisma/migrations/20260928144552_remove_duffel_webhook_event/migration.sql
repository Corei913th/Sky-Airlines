/*
  Warnings:

  - You are about to drop the `DuffelWebhookEvent` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "DuffelWebhookEvent" DROP CONSTRAINT "DuffelWebhookEvent_bookingId_fkey";

-- DropTable
DROP TABLE "DuffelWebhookEvent";
