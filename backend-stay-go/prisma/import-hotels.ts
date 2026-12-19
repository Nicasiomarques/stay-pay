import 'dotenv/config';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PrismaClient, CategoryType, UserRole } from '../src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';

/**
 * Non-destructive import of real Luanda establishments (prisma/data/luanda-hotels.json, built from
 * OpenStreetMap + Wikimedia Commons). Unlike prisma/seed.ts it NEVER deletes or updates anything:
 * - categories and amenities are created only when missing;
 * - a hotel is created only when no hotel with the same name exists;
 * - the superuser (admin@staygo.ao) is created only when missing and SEED_SUPERUSER_PASSWORD is set.
 * Safe to run repeatedly. Run: `npx ts-node prisma/import-hotels.ts`.
 */

interface ImportedHotel {
  osmId: string;
  name: string;
  category: keyof typeof CategoryType;
  location: string;
  latitude: number;
  longitude: number;
  distance: string;
  rating: number;
  basePrice: number;
  imageUrl: string;
  galleryImages: string[];
  description: string;
  rooms: Array<{ type: string; price: number; capacity: number; quantity: number }>;
  amenityNames: string[];
}

const AMENITIES: Array<{ name: string; icon: string; description: string }> = [
  { name: 'wifi', icon: 'wifi', description: 'Wi-Fi gratuito' },
  { name: 'pool', icon: 'pool', description: 'Piscina' },
  { name: 'parking', icon: 'car', description: 'Estacionamento' },
  { name: 'breakfast', icon: 'coffee', description: 'Café da manhã' },
  { name: 'gym', icon: 'dumbbell', description: 'Academia' },
  { name: 'spa', icon: 'sparkles', description: 'Spa' },
  { name: 'restaurant', icon: 'utensils', description: 'Restaurante' },
  { name: 'bar', icon: 'wine', description: 'Bar' },
  { name: 'ac', icon: 'snowflake', description: 'Ar condicionado' },
  { name: 'tv', icon: 'tv', description: 'TV' },
  { name: 'safe', icon: 'shield', description: 'Cofre' },
  { name: 'laundry', icon: 'shirt', description: 'Lavanderia' },
];

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function ensureCategories(): Promise<Map<string, number>> {
  for (const name of Object.values(CategoryType)) {
    await prisma.category.upsert({ where: { name }, update: {}, create: { name } });
  }
  const categories = await prisma.category.findMany();
  return new Map(categories.map((c) => [c.name, c.id]));
}

async function ensureAmenities(): Promise<Map<string, number>> {
  for (const amenity of AMENITIES) {
    await prisma.amenity.upsert({ where: { name: amenity.name }, update: {}, create: amenity });
  }
  const amenities = await prisma.amenity.findMany();
  return new Map(amenities.map((a) => [a.name, a.id]));
}

async function ensureSuperuser(): Promise<void> {
  const password = process.env.SEED_SUPERUSER_PASSWORD;
  const email = process.env.SEED_SUPERUSER_EMAIL || 'admin@staygo.ao';
  if (!password) {
    console.log('SEED_SUPERUSER_PASSWORD not set: superuser not created.');
    return;
  }
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`Superuser ${email} already exists: left unchanged.`);
    return;
  }
  await prisma.user.create({
    data: { email, name: 'StayGo Superuser', password: await bcrypt.hash(password, 10), role: UserRole.SUPERUSER },
  });
  console.log(`Created superuser ${email}.`);
}

async function main(): Promise<void> {
  const file = join(__dirname, 'data', 'luanda-hotels.json');
  const { hotels } = JSON.parse(readFileSync(file, 'utf8')) as { hotels: ImportedHotel[] };

  const categoryMap = await ensureCategories();
  const amenityMap = await ensureAmenities();

  let created = 0;
  let skipped = 0;
  for (const h of hotels) {
    const exists = await prisma.hotel.findFirst({ where: { name: h.name }, select: { id: true } });
    if (exists) {
      skipped++;
      continue;
    }
    await prisma.hotel.create({
      data: {
        name: h.name,
        location: h.location,
        latitude: h.latitude,
        longitude: h.longitude,
        distance: h.distance,
        rating: h.rating,
        reviewCount: 0,
        basePrice: h.basePrice,
        imageUrl: h.imageUrl,
        galleryImages: h.galleryImages,
        description: h.description,
        categoryId: categoryMap.get(h.category)!,
        rooms: { create: h.rooms },
        amenities: {
          create: h.amenityNames
            .filter((name) => amenityMap.has(name))
            .map((name) => ({ amenityId: amenityMap.get(name)! })),
        },
      },
    });
    created++;
  }
  console.log(`Hotels: ${created} created, ${skipped} already present (left unchanged).`);

  await ensureSuperuser();
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
