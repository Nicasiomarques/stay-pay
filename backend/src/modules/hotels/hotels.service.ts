import {
  Injectable,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '@config/prisma/prisma.service';
import { CacheService } from '@config/cache/cache.service';
import { ListHotelsDto } from './dto/list-hotels.dto';
import {
  HotelDTO,
  HotelResponseDto,
  HotelDetailResponseDto,
  MetaResponse,
  PensaoDetailsDTO,
  RoomDTO,
  BundleOfferDTO,
} from './dto/hotel-response.dto';

@Injectable()
export class HotelsService {
  private readonly logger = new Logger(HotelsService.name);
  private readonly CACHE_TTL = 300; // 5 minutes

  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  async getHotels(query: ListHotelsDto): Promise<HotelResponseDto> {
    const cacheKey = this.buildCacheKey(query);
    const cached = this.cache.get<HotelResponseDto>(cacheKey);

    if (cached) {
      this.logger.debug(`Cache hit for key: ${cacheKey}`);
      return cached;
    }

    this.logger.debug(`Cache miss for key: ${cacheKey}`);

    const { page = 1, limit = 10, ...filters } = query;
    const skip = (page - 1) * limit;

    const [hotels, total] = await Promise.all([
      this.findHotels(filters, skip, limit),
      this.countHotels(filters),
    ]);

    const response: HotelResponseDto = {
      hotels: this.mapToDTOs(hotels),
      meta: {
        total,
        page,
        perPage: limit,
        totalPages: Math.ceil(total / limit),
      },
    };

    this.cache.set(cacheKey, response, this.CACHE_TTL);
    this.logger.debug(`Cached response for key: ${cacheKey}`);

    return response;
  }

  async getHotelById(id: number): Promise<HotelDetailResponseDto> {
    const cacheKey = `hotel:${id}`;
    const cached = this.cache.get<HotelDTO>(cacheKey);

    if (cached) {
      this.logger.debug(`Cache hit for key: ${cacheKey}`);
      return { hotel: cached };
    }

    this.logger.debug(`Cache miss for key: ${cacheKey}`);

    const hotel = await this.prisma.hotel.findUnique({
      where: { id },
      include: {
        category: true,
        rooms: true,
        amenities: {
          include: {
            amenity: true,
          },
        },
        pensaoHourlyPrices: true,
        pensaoPrivacyFeatures: true,
      },
    });

    if (!hotel) {
      throw new NotFoundException('Hotel não encontrado');
    }

    const hotelDTO = this.mapToDTO(hotel);
    this.cache.set(cacheKey, hotelDTO, this.CACHE_TTL);
    this.logger.debug(`Cached response for key: ${cacheKey}`);

    return { hotel: hotelDTO };
  }

  private async findHotels(
    filters: Partial<ListHotelsDto>,
    skip: number,
    limit: number,
  ) {
    return this.prisma.hotel.findMany({
      skip,
      take: limit,
      where: this.buildWhereClause(filters),
      include: {
        category: true,
        rooms: {
          take: 1,
          orderBy: { price: 'asc' },
        },
        amenities: {
          include: { amenity: true },
        },
      },
      orderBy: this.buildOrderBy(filters.sortBy),
    });
  }

  private async countHotels(filters: Partial<ListHotelsDto>) {
    return this.prisma.hotel.count({
      where: this.buildWhereClause(filters),
    });
  }

  private buildWhereClause(filters: Partial<ListHotelsDto>): any {
    const where: any = {};

    if (filters.location) {
      where.OR = [
        { location: { contains: filters.location, mode: 'insensitive' } },
        { name: { contains: filters.location, mode: 'insensitive' } },
      ];
    }

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      where.basePrice = {};
      if (filters.minPrice !== undefined) {
        where.basePrice.gte = filters.minPrice;
      }
      if (filters.maxPrice !== undefined) {
        where.basePrice.lte = filters.maxPrice;
      }
    }

    if (filters.minRating !== undefined) {
      where.rating = { gte: filters.minRating };
    }

    if (filters.guests !== undefined) {
      where.rooms = {
        some: { capacity: { gte: filters.guests } },
      };
    }

    if (filters.amenities && filters.amenities.length > 0) {
      where.amenities = {
        some: {
          amenity: {
            name: { in: filters.amenities },
          },
        },
      };
    }

    if (filters.categories && filters.categories.length > 0) {
      where.category = {
        name: { in: filters.categories.map((c) => c.toUpperCase()) },
      };
    }

    return where;
  }

  private buildOrderBy(sortBy?: string): any {
    const orderMap: Record<string, any> = {
      'price-asc': { basePrice: 'asc' },
      'price-desc': { basePrice: 'desc' },
      rating: { rating: 'desc' },
      distance: { distance: 'asc' },
    };
    return orderMap[sortBy || 'rating'] || { rating: 'desc' };
  }

  private buildCacheKey(query: ListHotelsDto): string {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          value.forEach((v) => params.append(key, String(v)));
        } else {
          params.append(key, String(value));
        }
      }
    });
    return `hotels:${params.toString()}`;
  }

  private mapToDTOs(hotels: any[]): HotelDTO[] {
    return hotels.map((h) => this.mapToDTO(h));
  }

  private mapToDTO(hotel: any): HotelDTO {
    const { category, amenities, rooms, ...rest } = hotel;

    // Convert Decimal to Number
    const rating = Number(hotel.rating);
    const basePrice = Number(hotel.basePrice);

    // Calculate minimum price from rooms
    const minPrice =
      rooms.length > 0 ? Math.min(...rooms.map((r: any) => Number(r.price))) : basePrice;

    // Map rooms with composite IDs
    const mappedRooms: RoomDTO[] = rooms.map((r: any) => ({
      id: `${hotel.id}-${r.id}`,
      type: r.type,
      price: Number(r.price),
      capacity: r.capacity,
    }));

    // Map amenities array
    const mappedAmenities = amenities.map((a: any) => a.amenity.name);

    // Generate images array (using image URL as single item for now)
    const images = [hotel.imageUrl];

    // Map distance
    const distance = hotel.distance || null;

    const hotelDTO: HotelDTO = {
      id: hotel.id,
      name: hotel.name,
      location: hotel.location,
      rating,
      reviews: hotel.reviewCount,
      price: minPrice,
      distance,
      image: hotel.imageUrl,
      description: hotel.description,
      amenities: mappedAmenities,
      images,
      rooms: mappedRooms,
      category: category.name.toLowerCase(),
    };

    // Add pensaoDetails for PENSAO category
    if (category.name === 'PENSAO') {
      const pensaoDetails: PensaoDetailsDTO = {
        hourlyPrices:
          hotel.pensaoHourlyPrices?.map((p: any) => ({
            duration: p.duration,
            price: Number(p.price),
          })) || [],
        privacyFeatures: hotel.pensaoPrivacyFeatures?.map((p: any) => p.feature) || [],
        roomTheme: hotel.roomTheme || undefined,
        pensaoAmenities: (hotel.pensaoAmenities as string[]) || [],
        availability: hotel.availability || '24h',
      };
      hotelDTO.pensaoDetails = pensaoDetails;
    }

    // Add bundle (special offer) if available
    if (hotel.isBundle && hotel.bundleTitle) {
      // Calculate prices based on room + services
      const servicePrices = (hotel.bundleServicePrices as number[]) || [];
      const servicesTotal = servicePrices.reduce((sum: number, price: number) => sum + price, 0);
      const roomPrice = minPrice; // Base room price (per night)
      
      // Original = room + all services
      const originalPrice = roomPrice + servicesTotal;
      
      // Calculate discounted price
      const discountPercent = hotel.bundleDiscountPercent || 0;
      const discountAmount = originalPrice * (discountPercent / 100);
      const discountedPrice = originalPrice - discountAmount;

      const bundleDTO: BundleOfferDTO = {
        title: hotel.bundleTitle,
        services: (hotel.bundleServices as string[]) || [],
        originalPrice,
        discountedPrice: Math.round(discountedPrice),
        discountPercent,
      };
      hotelDTO.bundle = bundleDTO;
    }

    return hotelDTO;
  }
}
