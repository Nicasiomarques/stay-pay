import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { Hotel } from '@generated/prisma/client';
import { PrismaService } from '@config/prisma/prisma.service';
import { CacheService } from '@config/cache/cache.service';
import { ListOffersDto } from './dto/list-offers.dto';
import { OffersListResponseDto, OfferResponseDto } from './dto/offer-response.dto';

@Injectable()
export class OffersService {
  private readonly logger = new Logger(OffersService.name);
  private readonly CACHE_TTL = 120; // 2 minutes for offers

  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  async getOffers(query: ListOffersDto): Promise<OffersListResponseDto> {
    const cacheKey = this.buildCacheKey(query);
    const cached = this.cache.get<OffersListResponseDto>(cacheKey);

    if (cached) {
      this.logger.debug(`Cache hit for key: ${cacheKey}`);
      return cached;
    }

    this.logger.debug(`Cache miss for key: ${cacheKey}`);

    const { page = 1, limit = 10 } = query;
    const skip = (page - 1) * limit;

    // Get hotels with bundles (special offers)
    const [hotels, total] = await Promise.all([
      this.prisma.hotel.findMany({
        skip,
        take: limit,
        where: {
          isBundle: true,
        },
        include: {
          category: true,
          rooms: {
            take: 1,
            orderBy: { price: 'asc' },
          },
        },
        orderBy: { rating: 'desc' },
      }),
      this.prisma.hotel.count({
        where: {
          isBundle: true,
        },
      }),
    ]);

    const offers = hotels.map((hotel) => this.mapHotelToOffer(hotel));

    const response: OffersListResponseDto = {
      offers,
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

  async getOfferById(id: number): Promise<OfferResponseDto> {
    const cacheKey = `offer:${id}`;
    const cached = this.cache.get<OfferResponseDto>(cacheKey);

    if (cached) {
      this.logger.debug(`Cache hit for key: ${cacheKey}`);
      return cached;
    }

    this.logger.debug(`Cache miss for key: ${cacheKey}`);

    const hotel = await this.prisma.hotel.findFirst({
      where: {
        id,
        isBundle: true,
      },
      include: {
        category: true,
        rooms: {
          take: 1,
          orderBy: { price: 'asc' },
        },
      },
    });

    if (!hotel) {
      throw new NotFoundException('Oferta especial não encontrada');
    }

    const offer = this.mapHotelToOffer(hotel);

    const response: OfferResponseDto = {
      offer,
    };

    this.cache.set(cacheKey, response, this.CACHE_TTL);
    this.logger.debug(`Cached response for key: ${cacheKey}`);

    return response;
  }

  private mapHotelToOffer(hotel: Hotel) {
    const basePrice = Number(hotel.basePrice);
    const services = (hotel.bundleServices as string[]) || [];
    const servicePrices = (hotel.bundleServicePrices as number[]) || [];
    const servicesTotal = servicePrices.reduce((sum: number, price: number) => sum + price, 0);
    const discountPercent = hotel.bundleDiscountPercent || 0;

    // Calculate prices
    const originalPrice = basePrice + servicesTotal;
    const discountAmount = originalPrice * (discountPercent / 100);
    const discountedPrice = Math.round(originalPrice - discountAmount);

    return {
      id: hotel.id,
      title: hotel.bundleTitle,
      description: `${services.length} serviços incluídos`,
      discountPercentage: discountPercent,
      originalPrice,
      discountedPrice,
      hotelId: hotel.id,
      hotel: {
        id: hotel.id,
        name: hotel.name,
        location: hotel.location,
        image: hotel.imageUrl,
      },
      services,
      servicePrices,
    };
  }

  private buildCacheKey(query: ListOffersDto): string {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, String(value));
      }
    });
    return `offers:${params.toString()}`;
  }
}
