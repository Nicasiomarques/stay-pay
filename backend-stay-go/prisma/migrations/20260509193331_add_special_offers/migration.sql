-- CreateTable
CREATE TABLE "special_offers" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "discount_percentage" INTEGER NOT NULL,
    "original_price" DECIMAL(10,2) NOT NULL,
    "discounted_price" DECIMAL(10,2) NOT NULL,
    "hotel_id" INTEGER NOT NULL,
    "start_date" TIMESTAMP(3) NOT NULL,
    "end_date" TIMESTAMP(3) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "valid_until" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "special_offers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "special_offers_hotel_id_idx" ON "special_offers"("hotel_id");

-- CreateIndex
CREATE INDEX "special_offers_is_active_idx" ON "special_offers"("is_active");

-- CreateIndex
CREATE INDEX "special_offers_start_date_idx" ON "special_offers"("start_date");

-- CreateIndex
CREATE INDEX "special_offers_end_date_idx" ON "special_offers"("end_date");

-- CreateIndex
CREATE INDEX "special_offers_is_active_start_date_end_date_idx" ON "special_offers"("is_active", "start_date", "end_date");

-- AddForeignKey
ALTER TABLE "special_offers" ADD CONSTRAINT "special_offers_hotel_id_fkey" FOREIGN KEY ("hotel_id") REFERENCES "hotels"("id") ON DELETE CASCADE ON UPDATE CASCADE;
