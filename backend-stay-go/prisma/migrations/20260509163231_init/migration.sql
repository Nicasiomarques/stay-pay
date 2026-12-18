-- CreateEnum
CREATE TYPE "CategoryType" AS ENUM ('HOTEL', 'PENSAO', 'LUXURY', 'RESORT', 'INN', 'BUDGET', 'BOUTIQUE', 'BUSINESS');

-- CreateTable
CREATE TABLE "categories" (
    "id" SERIAL NOT NULL,
    "name" "CategoryType" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hotels" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "rating" DECIMAL(2,1) NOT NULL,
    "reviews" INTEGER NOT NULL DEFAULT 0,
    "base_price" DECIMAL(10,2) NOT NULL,
    "distance" TEXT,
    "image_url" TEXT NOT NULL,
    "description" TEXT,
    "category_id" INTEGER NOT NULL,
    "room_theme" TEXT,
    "availability" TEXT,
    "pensao_amenities" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "hotels_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rooms" (
    "id" SERIAL NOT NULL,
    "hotel_id" INTEGER NOT NULL,
    "type" TEXT NOT NULL,
    "price" DECIMAL(10,2) NOT NULL,
    "capacity" INTEGER NOT NULL,

    CONSTRAINT "rooms_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "amenities" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "icon" TEXT NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "amenities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hotel_amenities" (
    "hotel_id" INTEGER NOT NULL,
    "amenity_id" INTEGER NOT NULL,

    CONSTRAINT "hotel_amenities_pkey" PRIMARY KEY ("hotel_id","amenity_id")
);

-- CreateTable
CREATE TABLE "pensao_hourly_prices" (
    "id" SERIAL NOT NULL,
    "hotel_id" INTEGER NOT NULL,
    "duration" INTEGER NOT NULL,
    "price" DECIMAL(10,2) NOT NULL,

    CONSTRAINT "pensao_hourly_prices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pensao_privacy_features" (
    "id" SERIAL NOT NULL,
    "hotel_id" INTEGER NOT NULL,
    "feature" TEXT NOT NULL,

    CONSTRAINT "pensao_privacy_features_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "categories_name_key" ON "categories"("name");

-- CreateIndex
CREATE INDEX "hotels_location_idx" ON "hotels"("location");

-- CreateIndex
CREATE INDEX "hotels_base_price_idx" ON "hotels"("base_price");

-- CreateIndex
CREATE INDEX "hotels_rating_idx" ON "hotels"("rating");

-- CreateIndex
CREATE INDEX "hotels_category_id_idx" ON "hotels"("category_id");

-- CreateIndex
CREATE INDEX "rooms_hotel_id_idx" ON "rooms"("hotel_id");

-- CreateIndex
CREATE UNIQUE INDEX "amenities_name_key" ON "amenities"("name");

-- CreateIndex
CREATE INDEX "pensao_hourly_prices_hotel_id_idx" ON "pensao_hourly_prices"("hotel_id");

-- CreateIndex
CREATE UNIQUE INDEX "pensao_hourly_prices_hotel_id_duration_key" ON "pensao_hourly_prices"("hotel_id", "duration");

-- CreateIndex
CREATE INDEX "pensao_privacy_features_hotel_id_idx" ON "pensao_privacy_features"("hotel_id");

-- CreateIndex
CREATE UNIQUE INDEX "pensao_privacy_features_hotel_id_feature_key" ON "pensao_privacy_features"("hotel_id", "feature");

-- AddForeignKey
ALTER TABLE "hotels" ADD CONSTRAINT "hotels_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rooms" ADD CONSTRAINT "rooms_hotel_id_fkey" FOREIGN KEY ("hotel_id") REFERENCES "hotels"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hotel_amenities" ADD CONSTRAINT "hotel_amenities_hotel_id_fkey" FOREIGN KEY ("hotel_id") REFERENCES "hotels"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hotel_amenities" ADD CONSTRAINT "hotel_amenities_amenity_id_fkey" FOREIGN KEY ("amenity_id") REFERENCES "amenities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pensao_hourly_prices" ADD CONSTRAINT "pensao_hourly_prices_hotel_id_fkey" FOREIGN KEY ("hotel_id") REFERENCES "hotels"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pensao_privacy_features" ADD CONSTRAINT "pensao_privacy_features_hotel_id_fkey" FOREIGN KEY ("hotel_id") REFERENCES "hotels"("id") ON DELETE CASCADE ON UPDATE CASCADE;
