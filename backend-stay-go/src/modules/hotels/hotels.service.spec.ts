import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { PrismaService } from '@config/prisma/prisma.service';
import { CacheService } from '@config/cache/cache.service';
import { HotelsService } from './hotels.service';
import { ListHotelsDto } from './dto/list-hotels.dto';
import { CategoryType } from '@prisma/client';

describe('HotelsService', () => {
  let service: HotelsService;
  let prismaService: PrismaService;
  let cacheService: CacheService;

  const mockPrismaService = {
    hotel: {
      findMany: jest.fn(),
      count: jest.fn(),
      findUnique: jest.fn(),
    },
    $queryRaw: jest.fn(),
  };

  const mockCacheService = {
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
    flushAll: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HotelsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: CacheService,
          useValue: mockCacheService,
        },
      ],
    }).compile();

    service = module.get<HotelsService>(HotelsService);
    prismaService = module.get<PrismaService>(PrismaService);
    cacheService = module.get<CacheService>(CacheService);

    jest.clearAllMocks();
  });

  describe('getHotels', () => {
    it('should return cached data when available', async () => {
      const cachedResponse = {
        hotels: [
          {
            id: 1,
            name: 'Test Hotel',
            location: 'Luanda',
            rating: 4.5,
            reviews: 100,
            price: 50000,
            image: 'test.jpg',
            amenities: ['wifi'],
            images: ['test.jpg'],
            rooms: [{ id: '1-1', type: 'Standard', price: 50000, capacity: 2 }],
            category: 'hotel',
          },
        ],
        meta: { total: 1, page: 1, perPage: 10, totalPages: 1 },
      };

      mockCacheService.get.mockReturnValue(cachedResponse);

      const query: ListHotelsDto = { page: 1, limit: 10 };
      const result = await service.getHotels(query);

      expect(result).toEqual(cachedResponse);
      expect(cacheService.get).toHaveBeenCalled();
      expect(prismaService.hotel.findMany).not.toHaveBeenCalled();
    });

    it('should fetch from database when cache miss', async () => {
      const mockHotels = [
        {
          id: 1,
          name: 'Test Hotel',
          location: 'Luanda',
          rating: 4.5,
          reviews: 100,
          basePrice: 50000,
          imageUrl: 'test.jpg',
          description: 'Test description',
          category: { name: 'HOTEL' },
          rooms: [{ id: 1, type: 'Standard', price: 50000, capacity: 2 }],
          amenities: [],
          pensaoHourlyPrices: [],
          pensaoPrivacyFeatures: [],
        },
      ];

      mockCacheService.get.mockReturnValue(undefined);
      mockPrismaService.hotel.findMany.mockResolvedValue(mockHotels);
      mockPrismaService.hotel.count.mockResolvedValue(1);

      const query: ListHotelsDto = { page: 1, limit: 10 };
      const result = await service.getHotels(query);

      expect(prismaService.hotel.findMany).toHaveBeenCalled();
      expect(prismaService.hotel.count).toHaveBeenCalled();
      expect(cacheService.set).toHaveBeenCalled();
      expect(result).toHaveProperty('hotels');
      expect(result).toHaveProperty('meta');
    });

    it('should apply location filter correctly', async () => {
      mockCacheService.get.mockReturnValue(undefined);
      mockPrismaService.hotel.findMany.mockResolvedValue([]);
      mockPrismaService.hotel.count.mockResolvedValue(0);

      const query: ListHotelsDto = { location: 'Luanda', page: 1, limit: 10 };
      await service.getHotels(query);

      const whereClause = mockPrismaService.hotel.findMany.mock.calls[0][0].where;
      expect(whereClause.OR).toBeDefined();
      expect(whereClause.OR).toHaveLength(2);
    });

    it('should apply price range filter correctly', async () => {
      mockCacheService.get.mockReturnValue(undefined);
      mockPrismaService.hotel.findMany.mockResolvedValue([]);
      mockPrismaService.hotel.count.mockResolvedValue(0);

      const query: ListHotelsDto = { minPrice: 10000, maxPrice: 50000, page: 1, limit: 10 };
      await service.getHotels(query);

      const whereClause = mockPrismaService.hotel.findMany.mock.calls[0][0].where;
      expect(whereClause.basePrice).toBeDefined();
      expect(whereClause.basePrice.gte).toBe(10000);
      expect(whereClause.basePrice.lte).toBe(50000);
    });

    it('should apply rating filter correctly', async () => {
      mockCacheService.get.mockReturnValue(undefined);
      mockPrismaService.hotel.findMany.mockResolvedValue([]);
      mockPrismaService.hotel.count.mockResolvedValue(0);

      const query: ListHotelsDto = { minRating: 4.0, page: 1, limit: 10 };
      await service.getHotels(query);

      const whereClause = mockPrismaService.hotel.findMany.mock.calls[0][0].where;
      expect(whereClause.rating).toBeDefined();
      expect(whereClause.rating.gte).toBe(4.0);
    });

    it('should apply amenities filter correctly', async () => {
      mockCacheService.get.mockReturnValue(undefined);
      mockPrismaService.hotel.findMany.mockResolvedValue([]);
      mockPrismaService.hotel.count.mockResolvedValue(0);

      const query: ListHotelsDto = { amenities: ['wifi', 'pool'], page: 1, limit: 10 };
      await service.getHotels(query);

      const whereClause = mockPrismaService.hotel.findMany.mock.calls[0][0].where;
      expect(whereClause.amenities).toBeDefined();
      expect(whereClause.amenities.some.amenity.name.in).toEqual(['wifi', 'pool']);
    });

    it('should apply categories filter correctly', async () => {
      mockCacheService.get.mockReturnValue(undefined);
      mockPrismaService.hotel.findMany.mockResolvedValue([]);
      mockPrismaService.hotel.count.mockResolvedValue(0);

      const query: ListHotelsDto = { categories: ['hotel', 'pensao'], page: 1, limit: 10 };
      await service.getHotels(query);

      const whereClause = mockPrismaService.hotel.findMany.mock.calls[0][0].where;
      expect(whereClause.category).toBeDefined();
      expect(whereClause.category.name.in).toEqual(['HOTEL', 'PENSAO']);
    });

    it('should apply sorting correctly', async () => {
      mockCacheService.get.mockReturnValue(undefined);
      mockPrismaService.hotel.findMany.mockResolvedValue([]);
      mockPrismaService.hotel.count.mockResolvedValue(0);

      const query: ListHotelsDto = { sortBy: 'price-asc' as any, page: 1, limit: 10 };
      await service.getHotels(query);

      const orderBy = mockPrismaService.hotel.findMany.mock.calls[0][0].orderBy;
      expect(orderBy).toEqual({ basePrice: 'asc' });
    });

    it('should apply guests filter correctly', async () => {
      mockCacheService.get.mockReturnValue(undefined);
      mockPrismaService.hotel.findMany.mockResolvedValue([]);
      mockPrismaService.hotel.count.mockResolvedValue(0);

      const query: ListHotelsDto = { guests: 4, page: 1, limit: 10 };
      await service.getHotels(query);

      const whereClause = mockPrismaService.hotel.findMany.mock.calls[0][0].where;
      expect(whereClause.rooms).toBeDefined();
      expect(whereClause.rooms.some.capacity.gte).toBe(4);
    });

    it('should apply price-desc sorting', async () => {
      mockCacheService.get.mockReturnValue(undefined);
      mockPrismaService.hotel.findMany.mockResolvedValue([]);
      mockPrismaService.hotel.count.mockResolvedValue(0);

      const query: ListHotelsDto = { sortBy: 'price-desc' as any, page: 1, limit: 10 };
      await service.getHotels(query);

      const orderBy = mockPrismaService.hotel.findMany.mock.calls[0][0].orderBy;
      expect(orderBy).toEqual({ basePrice: 'desc' });
    });

    it('should apply rating sorting', async () => {
      mockCacheService.get.mockReturnValue(undefined);
      mockPrismaService.hotel.findMany.mockResolvedValue([]);
      mockPrismaService.hotel.count.mockResolvedValue(0);

      const query: ListHotelsDto = { sortBy: 'rating' as any, page: 1, limit: 10 };
      await service.getHotels(query);

      const orderBy = mockPrismaService.hotel.findMany.mock.calls[0][0].orderBy;
      expect(orderBy).toEqual({ rating: 'desc' });
    });

    it('should apply distance sorting', async () => {
      mockCacheService.get.mockReturnValue(undefined);
      mockPrismaService.hotel.findMany.mockResolvedValue([]);
      mockPrismaService.hotel.count.mockResolvedValue(0);

      const query: ListHotelsDto = { sortBy: 'distance' as any, page: 1, limit: 10 };
      await service.getHotels(query);

      const orderBy = mockPrismaService.hotel.findMany.mock.calls[0][0].orderBy;
      expect(orderBy).toEqual({ distance: 'asc' });
    });

    it('should apply multiple filters together', async () => {
      mockCacheService.get.mockReturnValue(undefined);
      mockPrismaService.hotel.findMany.mockResolvedValue([]);
      mockPrismaService.hotel.count.mockResolvedValue(0);

      const query: ListHotelsDto = {
        location: 'Luanda',
        minPrice: 10000,
        amenities: ['wifi'],
        page: 1,
        limit: 10,
      };
      await service.getHotels(query);

      const whereClause = mockPrismaService.hotel.findMany.mock.calls[0][0].where;
      expect(whereClause.OR).toBeDefined();
      expect(whereClause.basePrice).toBeDefined();
      expect(whereClause.amenities).toBeDefined();
    });

    it('should return empty array when no hotels found', async () => {
      mockCacheService.get.mockReturnValue(undefined);
      mockPrismaService.hotel.findMany.mockResolvedValue([]);
      mockPrismaService.hotel.count.mockResolvedValue(0);

      const query: ListHotelsDto = { page: 1, limit: 10 };
      const result = await service.getHotels(query);

      expect(result.hotels).toEqual([]);
      expect(result.meta.total).toBe(0);
      expect(result.meta.totalPages).toBe(0);
    });
  });

  describe('getHotelById', () => {
    it('should return cached hotel when available', async () => {
      const cachedHotel = {
        id: 1,
        name: 'Test Hotel',
        location: 'Luanda',
        rating: 4.5,
        reviews: 100,
        price: 50000,
        image: 'test.jpg',
        amenities: ['wifi'],
        images: ['test.jpg'],
        rooms: [{ id: '1-1', type: 'Standard', price: 50000, capacity: 2 }],
        category: 'hotel',
      };

      mockCacheService.get.mockReturnValue(cachedHotel);

      const result = await service.getHotelById(1);

      expect(result.hotel).toEqual(cachedHotel);
      expect(cacheService.get).toHaveBeenCalledWith('hotel:1');
      expect(prismaService.hotel.findUnique).not.toHaveBeenCalled();
    });

    it('should return hotel from database when cache miss', async () => {
      const mockHotel = {
        id: 1,
        name: 'Test Hotel',
        location: 'Luanda',
        rating: 4.5,
        reviews: 100,
        basePrice: 50000,
        imageUrl: 'test.jpg',
        description: 'Test description',
        category: { name: 'HOTEL' },
        rooms: [{ id: 1, type: 'Standard', price: 50000, capacity: 2 }],
        amenities: [],
        pensaoHourlyPrices: [],
        pensaoPrivacyFeatures: [],
      };

      mockCacheService.get.mockReturnValue(undefined);
      mockPrismaService.hotel.findUnique.mockResolvedValue(mockHotel);

      const result = await service.getHotelById(1);

      expect(prismaService.hotel.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
        include: {
          category: true,
          hotelCategories: { include: { category: true } },
          rooms: true,
          amenities: { include: { amenity: true } },
          pensaoHourlyPrices: true,
          pensaoPrivacyFeatures: true,
          reviews: true,
          productServices: true,
          offers: true,
        },
      });
      expect(cacheService.set).toHaveBeenCalled();
      expect(result.hotel).toBeDefined();
    });

    it('should throw NotFoundException when hotel not found', async () => {
      mockCacheService.get.mockReturnValue(undefined);
      mockPrismaService.hotel.findUnique.mockResolvedValue(null);

      await expect(service.getHotelById(999)).rejects.toThrow(NotFoundException);
    });

    it('should include pensaoDetails for PENSAO category', async () => {
      const mockHotel = {
        id: 1,
        name: 'Pensão Test',
        location: 'Luanda',
        rating: 4.5,
        reviews: 100,
        basePrice: 15000,
        imageUrl: 'test.jpg',
        description: 'Test description',
        category: { name: 'PENSAO' },
        roomTheme: 'Confortável',
        availability: '24h',
        pensaoAmenities: ['TV', 'Wi-Fi'],
        rooms: [{ id: 1, type: 'Standard', price: 15000, capacity: 2 }],
        amenities: [],
        pensaoHourlyPrices: [{ duration: 2, price: 15000 }],
        pensaoPrivacyFeatures: [{ feature: 'discrete-entrance' }],
      };

      mockCacheService.get.mockReturnValue(undefined);
      mockPrismaService.hotel.findUnique.mockResolvedValue(mockHotel);

      const result = await service.getHotelById(1);

      expect(result.hotel.pensaoDetails).toBeDefined();
      const details = result.hotel.pensaoDetails!;
      expect(details.hourlyPrices).toEqual([{ duration: 2, price: 15000 }]);
      expect(details.privacyFeatures).toEqual(['discrete-entrance']);
      expect(details.roomTheme).toBe('Confortável');
    });

    it('should not include pensaoDetails for non-PENSAO category', async () => {
      const mockHotel = {
        id: 1,
        name: 'Hotel Test',
        location: 'Luanda',
        rating: 4.5,
        reviews: 100,
        basePrice: 50000,
        imageUrl: 'test.jpg',
        description: 'Test description',
        category: { name: 'HOTEL' },
        roomTheme: null,
        availability: null,
        pensaoAmenities: null,
        rooms: [{ id: 1, type: 'Standard', price: 50000, capacity: 2 }],
        amenities: [],
        pensaoHourlyPrices: [],
        pensaoPrivacyFeatures: [],
      };

      mockCacheService.get.mockReturnValue(undefined);
      mockPrismaService.hotel.findUnique.mockResolvedValue(mockHotel);

      const result = await service.getHotelById(1);

      expect(result.hotel.pensaoDetails).toBeUndefined();
      expect(result.hotel.category).toBe('hotel');
    });
  });
});
