/*
  Warnings:

  - You are about to drop the `special_offers` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "special_offers" DROP CONSTRAINT "special_offers_hotel_id_fkey";

-- AlterTable
ALTER TABLE "hotels" ADD COLUMN     "bundle_discount_percent" INTEGER,
ADD COLUMN     "bundle_service_prices" JSONB,
ADD COLUMN     "bundle_services" JSONB,
ADD COLUMN     "bundle_title" TEXT,
ADD COLUMN     "is_bundle" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "phone" TEXT,
ADD COLUMN     "preferences" JSONB DEFAULT '{ "language": "pt", "currency": "AOA", "notifications": true }';

-- DropTable
DROP TABLE "special_offers";

-- CreateIndex
CREATE INDEX "hotels_is_bundle_idx" ON "hotels"("is_bundle");
