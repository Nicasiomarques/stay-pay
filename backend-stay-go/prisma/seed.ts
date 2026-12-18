import 'dotenv/config';
import { PrismaClient, CategoryType, UserRole } from '../src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  console.log('Starting database seed...');

  // Clear existing data (in correct order to respect FK constraints)
  await prisma.pensaoPrivacyFeature.deleteMany();
  await prisma.pensaoHourlyPrice.deleteMany();
  await prisma.pensaoHourlyPrice.deleteMany();
  await prisma.hotelAmenity.deleteMany();
  await prisma.review.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.room.deleteMany();
  await prisma.hotel.deleteMany();
  await prisma.amenity.deleteMany();
  await prisma.category.deleteMany();
  await prisma.staff.deleteMany();
  await prisma.user.deleteMany();

  // Create categories
  const categories = await Promise.all([
    prisma.category.create({ data: { name: CategoryType.HOTEL } }),
    prisma.category.create({ data: { name: CategoryType.PENSAO } }),
    prisma.category.create({ data: { name: CategoryType.LUXURY } }),
    prisma.category.create({ data: { name: CategoryType.RESORT } }),
    prisma.category.create({ data: { name: CategoryType.INN } }),
    prisma.category.create({ data: { name: CategoryType.BUDGET } }),
    prisma.category.create({ data: { name: CategoryType.BOUTIQUE } }),
    prisma.category.create({ data: { name: CategoryType.BUSINESS } }),
  ]);

  console.log(`Created ${categories.length} categories`);

  // Create amenities
  const amenities = await Promise.all([
    prisma.amenity.create({ data: { name: 'wifi', icon: 'wifi', description: 'Wi-Fi gratuito' } }),
    prisma.amenity.create({ data: { name: 'pool', icon: 'pool', description: 'Piscina' } }),
    prisma.amenity.create({ data: { name: 'parking', icon: 'car', description: 'Estacionamento' } }),
    prisma.amenity.create({ data: { name: 'breakfast', icon: 'coffee', description: 'Café da manhã' } }),
    prisma.amenity.create({ data: { name: 'gym', icon: 'dumbbell', description: 'Academia' } }),
    prisma.amenity.create({ data: { name: 'spa', icon: 'sparkles', description: 'Spa' } }),
    prisma.amenity.create({ data: { name: 'restaurant', icon: 'utensils', description: 'Restaurante' } }),
    prisma.amenity.create({ data: { name: 'bar', icon: 'wine', description: 'Bar' } }),
    prisma.amenity.create({ data: { name: 'ac', icon: 'snowflake', description: 'Ar condicionado' } }),
    prisma.amenity.create({ data: { name: 'tv', icon: 'tv', description: 'TV' } }),
    prisma.amenity.create({ data: { name: 'safe', icon: 'shield', description: 'Cofre' } }),
    prisma.amenity.create({ data: { name: 'laundry', icon: 'shirt', description: 'Lavanderia' } }),
  ]);

  console.log(`Created ${amenities.length} amenities`);

  const amenityMap = new Map(amenities.map((a) => [a.name, a.id]));
  const categoryMap = new Map(categories.map((c) => [c.name, c.id]));

  // Helper to create hotel with rooms and amenities
  const galleryPool = [
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
    'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800',
    'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800',
    'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800',
    'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800',
    'https://images.unsplash.com/photo-1590490360182-f33fb0d36556?w=800',
    'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800',
    'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800',
    'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800',
  ];

  const pickGallery = (imageUrl: string, count: number = 3): string[] => {
    const pool = galleryPool.filter((url) => url !== imageUrl);
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  };

  const createHotel = async (data: {
    name: string;
    location: string;
    rating: number;
    reviews: number;
    basePrice: number;
    distance?: string;
    imageUrl: string;
    galleryImages?: string[];
    description?: string;
    category: CategoryType;
    rooms: Array<{ type: string; price: number; capacity: number; quantity?: number }>;
    amenityNames: string[];
    isPensao?: boolean;
    pensaoDetails?: {
      roomTheme?: string;
      availability?: string;
      pensaoAmenities?: string[];
      hourlyPrices?: Array<{ duration: number; price: number }>;
      privacyFeatures?: string[];
    };
    bundle?: {
      isBundle: boolean;
      title: string;
      services: string[];
      servicePrices: number[];
      discountPercent: number;
    };
  }) => {
    const hotel = await prisma.hotel.create({
      data: {
        name: data.name,
        location: data.location,
        rating: data.rating,
        reviewCount: data.reviews,
        basePrice: data.basePrice,
        distance: data.distance,
        imageUrl: data.imageUrl,
        galleryImages: data.galleryImages || pickGallery(data.imageUrl),
        description: data.description,
        categoryId: categoryMap.get(data.category)!,
        rooms: {
          create: data.rooms,
        },
        amenities: {
          create: data.amenityNames.map((name) => ({
            amenityId: amenityMap.get(name)!,
          })),
        },
        ...(data.isPensao && {
          roomTheme: data.pensaoDetails?.roomTheme,
          availability: data.pensaoDetails?.availability,
          pensaoAmenities: data.pensaoDetails?.pensaoAmenities as any,
          pensaoHourlyPrices: {
            create: data.pensaoDetails?.hourlyPrices || [],
          },
          pensaoPrivacyFeatures: {
            create: data.pensaoDetails?.privacyFeatures?.map((feature) => ({ feature })) || [],
          },
        }),
        ...(data.bundle && {
          isBundle: data.bundle.isBundle,
          bundleTitle: data.bundle.title,
          bundleServices: data.bundle.services as any,
          bundleServicePrices: data.bundle.servicePrices as any,
          bundleDiscountPercent: data.bundle.discountPercent,
        }),
      },
    });

    return hotel;
  };

  // Create hotels
  const hotels = await Promise.all([
    // Regular Hotels
    createHotel({
      name: 'Hotel Presidente',
      location: 'Luanda, Angola',
      rating: 4.5,
      reviews: 342,
      basePrice: 45000,
      distance: '2.3 km',
      imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
      description: 'Hotel elegante no centro de Luanda com excelente infraestrutura.',
      category: CategoryType.HOTEL,
      rooms: [
        { type: 'Standard', price: 45000, capacity: 2, quantity: 10 },
        { type: 'Deluxe', price: 65000, capacity: 2, quantity: 5 },
        { type: 'Suite', price: 120000, capacity: 4, quantity: 1 },
      ],
      amenityNames: ['wifi', 'pool', 'parking', 'breakfast', 'restaurant', 'bar', 'ac', 'tv'],
    }),

    createHotel({
      name: 'Talatona Convention Hotel',
      location: 'Luanda, Angola',
      rating: 4.8,
      reviews: 523,
      basePrice: 85000,
      distance: '12.5 km',
      imageUrl: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800',
      description: 'Hotel de luxo com centro de convenções e todas as comodidades.',
      category: CategoryType.LUXURY,
      rooms: [
        { type: 'Deluxe', price: 85000, capacity: 2, quantity: 8 },
        { type: 'Executive Suite', price: 150000, capacity: 3, quantity: 3 },
        { type: 'Presidential Suite', price: 350000, capacity: 6, quantity: 1 },
      ],
      amenityNames: ['wifi', 'pool', 'parking', 'breakfast', 'gym', 'spa', 'restaurant', 'bar', 'ac', 'tv', 'safe', 'laundry'],
    }),

    createHotel({
      name: 'Pensão Rosa',
      location: 'Luanda, Angola',
      rating: 4.2,
      reviews: 156,
      basePrice: 15000,
      distance: '3.1 km',
      imageUrl: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800',
      description: 'Pensão confortável para estadias curtas com privacidade.',
      category: CategoryType.PENSAO,
      isPensao: true,
      pensaoDetails: {
        roomTheme: 'Confortável',
        availability: '24h',
        pensaoAmenities: ['TV', 'Wi-Fi', 'Ar condicionado', 'Banheiro privado'],
        hourlyPrices: [
          { duration: 2, price: 15000 },
          { duration: 4, price: 25000 },
          { duration: 6, price: 35000 },
          { duration: 8, price: 45000 },
          { duration: 12, price: 60000 },
        ],
        privacyFeatures: ['discrete-entrance', 'auto-checkin'],
      },
      rooms: [
        { type: 'Standard', price: 15000, capacity: 2 },
        { type: 'Deluxe', price: 20000, capacity: 3 },
      ],
      amenityNames: ['wifi', 'ac', 'tv', 'safe'],
    }),

    createHotel({
      name: 'Pousada do Mar',
      location: 'Benguela, Angola',
      rating: 4.6,
      reviews: 234,
      basePrice: 35000,
      distance: '1.5 km',
      imageUrl: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800',
      description: 'Pousada à beira-mar com vista deslumbrante.',
      category: CategoryType.INN,
      rooms: [
        { type: 'Standard', price: 35000, capacity: 2 },
        { type: 'Mar Suite', price: 55000, capacity: 2 },
      ],
      amenityNames: ['wifi', 'parking', 'breakfast', 'restaurant', 'ac', 'tv'],
    }),

    createHotel({
      name: 'Parque de Fátima Resort',
      location: 'Luanda, Angola',
      rating: 4.7,
      reviews: 412,
      basePrice: 120000,
      distance: '8.2 km',
      imageUrl: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800',
      description: 'Resort completo com múltiplas piscinas e área verde.',
      category: CategoryType.RESORT,
      rooms: [
        { type: 'Garden View', price: 120000, capacity: 2 },
        { type: 'Pool Villa', price: 200000, capacity: 4 },
        { type: 'Royal Villa', price: 450000, capacity: 6 },
      ],
      amenityNames: ['wifi', 'pool', 'parking', 'breakfast', 'gym', 'spa', 'restaurant', 'bar', 'ac', 'tv', 'safe', 'laundry'],
    }),

    createHotel({
      name: 'Hotel Econômico Centro',
      location: 'Luanda, Angola',
      rating: 3.8,
      reviews: 189,
      basePrice: 25000,
      distance: '0.8 km',
      imageUrl: 'https://images.unsplash.com/photo-1590490360182-f33fb0d36556?w=800',
      description: 'Opção econômica no centro com excelente custo-benefício.',
      category: CategoryType.BUDGET,
      rooms: [
        { type: 'Standard', price: 25000, capacity: 2 },
        { type: 'Twin', price: 30000, capacity: 3 },
      ],
      amenityNames: ['wifi', 'parking', 'ac', 'tv'],
    }),

    createHotel({
      name: 'Pensão Discreta',
      location: 'Luanda, Angola',
      rating: 4.4,
      reviews: 98,
      basePrice: 18000,
      distance: '4.5 km',
      imageUrl: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800',
      description: 'Pensão com total privacidade e estacionamento privado.',
      category: CategoryType.PENSAO,
      isPensao: true,
      pensaoDetails: {
        roomTheme: 'Moderno',
        availability: '24h',
        pensaoAmenities: ['TV', 'Wi-Fi', 'Ar condicionado', 'Mini-cozinha'],
        hourlyPrices: [
          { duration: 2, price: 18000 },
          { duration: 4, price: 30000 },
          { duration: 6, price: 42000 },
          { duration: 8, price: 54000 },
          { duration: 12, price: 72000 },
        ],
        privacyFeatures: ['discrete-entrance', 'auto-checkin', 'private-garage'],
      },
      rooms: [
        { type: 'Standard', price: 18000, capacity: 2 },
        { type: 'Suite', price: 28000, capacity: 3 },
      ],
      amenityNames: ['wifi', 'ac', 'tv', 'parking'],
    }),

    createHotel({
      name: 'Hotel Boutique do Miradouro',
      location: 'Huambo, Angola',
      rating: 4.9,
      reviews: 87,
      basePrice: 75000,
      distance: '2.0 km',
      imageUrl: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800',
      description: 'Hotel boutique com design exclusivo e vista panorâmica.',
      category: CategoryType.BOUTIQUE,
      rooms: [
        { type: 'Designer Room', price: 75000, capacity: 2 },
        { type: 'Penthouse', price: 180000, capacity: 4 },
      ],
      amenityNames: ['wifi', 'breakfast', 'gym', 'spa', 'restaurant', 'bar', 'ac', 'tv', 'safe'],
    }),

    createHotel({
      name: 'Hotel Empresarial Executive',
      location: 'Luanda, Angola',
      rating: 4.3,
      reviews: 267,
      basePrice: 65000,
      distance: '5.5 km',
      imageUrl: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800',
      description: 'Hotel focado em negócios com sala de reuniões.',
      category: CategoryType.BUSINESS,
      rooms: [
        { type: 'Business', price: 65000, capacity: 2 },
        { type: 'Executive', price: 95000, capacity: 2 },
      ],
      amenityNames: ['wifi', 'parking', 'breakfast', 'gym', 'restaurant', 'bar', 'ac', 'tv', 'safe', 'laundry'],
    }),

    createHotel({
      name: 'Pensão Tropical',
      location: 'Benguela, Angola',
      rating: 4.1,
      reviews: 134,
      basePrice: 12000,
      distance: '1.2 km',
      imageUrl: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800',
      description: 'Pensão agradável perto da praia.',
      category: CategoryType.PENSAO,
      isPensao: true,
      pensaoDetails: {
        roomTheme: 'Tropical',
        availability: '24h',
        pensaoAmenities: ['TV', 'Wi-Fi', 'Ventilador'],
        hourlyPrices: [
          { duration: 2, price: 12000 },
          { duration: 4, price: 20000 },
          { duration: 6, price: 28000 },
          { duration: 8, price: 36000 },
          { duration: 12, price: 48000 },
        ],
        privacyFeatures: ['discrete-entrance'],
      },
      rooms: [
        { type: 'Standard', price: 12000, capacity: 2 },
      ],
      amenityNames: ['wifi', 'tv'],
    }),

    createHotel({
      name: 'Hotel da Baixa',
      location: 'Luanda, Angola',
      rating: 4.0,
      reviews: 321,
      basePrice: 32000,
      distance: '0.5 km',
      imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
      description: 'Hotel tradicional no coração da baixa.',
      category: CategoryType.HOTEL,
      rooms: [
        { type: 'Standard', price: 32000, capacity: 2 },
        { type: 'Superior', price: 45000, capacity: 2 },
      ],
      amenityNames: ['wifi', 'breakfast', 'restaurant', 'ac', 'tv'],
    }),

    createHotel({
      name: 'Resort Costa Verde',
      location: 'Namibe, Angola',
      rating: 4.8,
      reviews: 156,
      basePrice: 150000,
      distance: '0.2 km',
      imageUrl: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800',
      description: 'Resort de praia com infraestrutura completa.',
      category: CategoryType.RESORT,
      rooms: [
        { type: 'Beach Bungalow', price: 150000, capacity: 2 },
        { type: 'Ocean Villa', price: 300000, capacity: 4 },
      ],
      amenityNames: ['wifi', 'pool', 'parking', 'breakfast', 'gym', 'spa', 'restaurant', 'bar', 'ac', 'tv', 'safe', 'laundry'],
    }),

    createHotel({
      name: 'Pensão Central',
      location: 'Huambo, Angola',
      rating: 3.9,
      reviews: 89,
      basePrice: 14000,
      distance: '0.3 km',
      imageUrl: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800',
      description: 'Pensão simples e funcional no centro.',
      category: CategoryType.PENSAO,
      isPensao: true,
      pensaoDetails: {
        roomTheme: 'Simples',
        availability: '24h',
        pensaoAmenities: ['TV', 'Wi-Fi'],
        hourlyPrices: [
          { duration: 2, price: 14000 },
          { duration: 4, price: 23000 },
          { duration: 6, price: 32000 },
          { duration: 8, price: 41000 },
          { duration: 12, price: 55000 },
        ],
        privacyFeatures: ['discrete-entrance'],
      },
      rooms: [
        { type: 'Standard', price: 14000, capacity: 2 },
      ],
      amenityNames: ['wifi', 'tv'],
    }),

    createHotel({
      name: 'Hotel Internacional',
      location: 'Luanda, Angola',
      rating: 4.4,
      reviews: 289,
      basePrice: 55000,
      distance: '3.8 km',
      imageUrl: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800',
      description: 'Hotel internacional com padrão de qualidade.',
      category: CategoryType.HOTEL,
      rooms: [
        { type: 'Standard', price: 55000, capacity: 2 },
        { type: 'Deluxe', price: 80000, capacity: 2 },
        { type: 'Suite', price: 140000, capacity: 3 },
      ],
      amenityNames: ['wifi', 'pool', 'parking', 'breakfast', 'gym', 'restaurant', 'bar', 'ac', 'tv', 'safe', 'laundry'],
    }),

    createHotel({
      name: 'Pensão Privada',
      location: 'Luanda, Angola',
      rating: 4.6,
      reviews: 112,
      basePrice: 20000,
      distance: '6.2 km',
      imageUrl: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800',
      description: 'Pensão com máxima privacidade para casais.',
      category: CategoryType.PENSAO,
      isPensao: true,
      pensaoDetails: {
        roomTheme: 'Romântico',
        availability: '24h',
        pensaoAmenities: ['TV', 'Wi-Fi', 'Ar condicionado', 'Jacuzzi'],
        hourlyPrices: [
          { duration: 2, price: 20000 },
          { duration: 4, price: 35000 },
          { duration: 6, price: 50000 },
          { duration: 8, price: 65000 },
          { duration: 12, price: 90000 },
        ],
        privacyFeatures: ['discrete-entrance', 'auto-checkin', 'private-garage'],
      },
      rooms: [
        { type: 'Romantic Suite', price: 20000, capacity: 2 },
      ],
      amenityNames: ['wifi', 'ac', 'tv', 'parking'],
    }),
  ]);

console.log(`Created ${hotels.length} hotels`);

// Create bundle offers for some hotels (Hotel + Services with discount)
  // These will appear as special offers in the app
  const bundleHotels = await Promise.all([
    // Hotel Presidente - Pacote Wellness
    prisma.hotel.update({
      where: { id: hotels[0].id }, // Hotel Presidente
      data: {
        isBundle: true,
        bundleTitle: 'Pacote Wellness Weekend',
        bundleServices: ['Café da manhã', 'Massagem relaxante', 'Acesso ao Spa'] as any,
        bundleServicePrices: [15000, 20000, 15000] as any,
        bundleDiscountPercent: 25,
      },
    }),
    // Talatona - Pacote Executivo
    prisma.hotel.update({
      where: { id: hotels[1].id }, // Talatona Convention Hotel
      data: {
        isBundle: true,
        bundleTitle: 'Pacote Executivo Premium',
        bundleServices: ['Café da manhã', 'Almoço executivo', 'Sala de reuniões'] as any,
        bundleServicePrices: [15000, 25000, 30000] as any,
        bundleDiscountPercent: 30,
      },
    }),
    // Tridente - Pacote Spa
    prisma.hotel.update({
      where: { id: hotels[2].id }, // Tridente Hotel
      data: {
        isBundle: true,
        bundleTitle: 'Pacote Spa & Relax',
        bundleServices: ['Café da manhã', 'Spa completo', 'Jantar romântico'] as any,
        bundleServicePrices: [15000, 35000, 20000] as any,
        bundleDiscountPercent: 35,
      },
    }),
    // Royal - Pacote Lua de Mel
    prisma.hotel.update({
      where: { id: hotels[4].id }, // Royal Accommodations
      data: {
        isBundle: true,
        bundleTitle: 'Pacote Lua de Mel',
        bundleServices: ['Café da manhã no quarto', 'Champagne', 'Spa a dois', 'Jantar especial'] as any,
        bundleServicePrices: [10000, 15000, 30000, 25000] as any,
        bundleDiscountPercent: 40,
      },
    }),
  ]);

  console.log(`Created ${bundleHotels.length} bundle offers`);

  // Create admin users
  // Never use the default passwords outside local development: set SEED_SUPERUSER_PASSWORD / SEED_HOTEL_ADMIN_PASSWORD.
  if (process.env.NODE_ENV === 'production' && (!process.env.SEED_SUPERUSER_PASSWORD || !process.env.SEED_HOTEL_ADMIN_PASSWORD)) {
    throw new Error('Set SEED_SUPERUSER_PASSWORD and SEED_HOTEL_ADMIN_PASSWORD before seeding a production database');
  }
  const superuserPlain = process.env.SEED_SUPERUSER_PASSWORD || 'Admin123!';
  const hotelAdminPlain = process.env.SEED_HOTEL_ADMIN_PASSWORD || 'Hotel123!';
  const superuserPassword = await bcrypt.hash(superuserPlain, 10);
  const hotelAdminPassword = await bcrypt.hash(hotelAdminPlain, 10);

  const superuser = await prisma.user.create({
    data: {
      email: 'admin@staygo.ao',
      name: 'StayGo Superuser',
      password: superuserPassword,
      role: UserRole.SUPERUSER,
    },
  });

  console.log('Created superuser: admin@staygo.ao' + (process.env.SEED_SUPERUSER_PASSWORD ? '' : ' / Admin123! (default dev password)'));

  // Create hotel admins for first few hotels
  const hotelAdmins = await Promise.all([
    prisma.user.create({
      data: {
        email: 'hotel1@staygo.ao',
        name: 'Hotel Presidente Admin',
        password: hotelAdminPassword,
        role: UserRole.HOTEL_ADMIN,
        hotelId: hotels[0].id, // Hotel Presidente
      },
    }),
    prisma.user.create({
      data: {
        email: 'hotel2@staygo.ao',
        name: 'Talatona Admin',
        password: hotelAdminPassword,
        role: UserRole.HOTEL_ADMIN,
        hotelId: hotels[1].id, // Talatona Convention Hotel
      },
    }),
    prisma.user.create({
      data: {
        email: 'hotel3@staygo.ao',
        name: 'Pensão Rosa Admin',
        password: hotelAdminPassword,
        role: UserRole.HOTEL_ADMIN,
        hotelId: hotels[2].id, // Pensão Rosa
      },
    }),
  ]);

  console.log(`Created ${hotelAdmins.length} hotel admins:`);
  console.log('  - hotel1@staygo.ao / Hotel123! (Hotel Presidente)');
  console.log('  - hotel2@staygo.ao / Hotel123! (Talatona Convention Hotel)');
  console.log('  - hotel3@staygo.ao / Hotel123! (Pensão Rosa)');

  // Create some staff members
  const staff = await Promise.all([
    prisma.staff.create({
      data: {
        name: 'João Rececionista',
        email: 'joao@staff.com',
        phone: '+244 923 456 789',
        position: 'Rececionista',
        hotelId: hotels[0].id,
        createdById: superuser.id,
      },
    }),
    prisma.staff.create({
      data: {
        name: 'Maria Camareira',
        email: 'maria@staff.com',
        phone: '+244 923 456 790',
        position: 'Camareira',
        hotelId: hotels[0].id,
        createdById: hotelAdmins[0].id,
      },
    }),
    prisma.staff.create({
      data: {
        name: 'Carlos Gerente',
        email: 'carlos@staff.com',
        phone: '+244 923 456 791',
        position: 'Gerente',
        hotelId: hotels[1].id,
        createdById: hotelAdmins[1].id,
      },
    }),
  ]);

  console.log(`Created ${staff.length} staff members`);

  console.log('Database seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
