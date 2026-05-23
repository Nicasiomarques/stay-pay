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
  ProductServiceDTO,
  OfferDTO,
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
        hotelCategories: {
          include: { category: true },
        },
        rooms: true,
        amenities: {
          include: {
            amenity: true,
          },
        },
        pensaoHourlyPrices: true,
        pensaoPrivacyFeatures: true,
        reviews: true,
        productServices: true,
        offers: true,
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

  async getNearbyHotels(query: ListHotelsDto): Promise<HotelResponseDto> {
    const { latitude, longitude, radius = 10, page = 1, limit = 10 } = query;

    if (!latitude || !longitude) {
      throw new NotFoundException('latitude and longitude are required');
    }

    const skip = (page - 1) * limit;

    const allHotels = await this.prisma.hotel.findMany({
      where: this.buildWhereClause(query),
      include: {
        category: true,
        rooms: true,
        amenities: { include: { amenity: true } },
        reviews: { select: { rating: true } },
        productServices: true,
        offers: { where: { isActive: true } },
      },
    });

    const R = 6371;
    const toRad = (deg: number) => (deg * Math.PI) / 180;

    const nearby = allHotels
      .map(hotel => {
        if (hotel.latitude == null || hotel.longitude == null) return null;
        const dLat = toRad(hotel.latitude - latitude);
        const dLng = toRad(hotel.longitude - longitude);
        const a =
          Math.sin(dLat / 2) ** 2 +
          Math.cos(toRad(latitude)) *
            Math.cos(toRad(hotel.latitude)) *
            Math.sin(dLng / 2) ** 2;
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const dist = R * c;
        return { hotel, distance: dist };
      })
      .filter((item): item is NonNullable<typeof item> =>
        item !== null && item.distance <= radius
      )
      .sort((a, b) => a.distance - b.distance);

    const total = nearby.length;
    const paginated = nearby.slice(skip, skip + limit);
    const hotels = paginated.map(({ hotel, distance }) => ({
      ...hotel,
      distance: `${distance.toFixed(1)} km`,
    }));

    const response: HotelResponseDto = {
      hotels: this.mapToDTOs(hotels),
      meta: {
        total,
        page,
        perPage: limit,
        totalPages: Math.ceil(total / limit),
      },
    };

    return response;
  }

  async createHotel(data: any) {
    const {
      name,
      description,
      location,
      rating,
      priceRange,
      amenities = [],
      images = [],
      policies = [],
      categories,
      productServices,
      offers,
    } = data;

    const hotel = await this.prisma.hotel.create({
      data: {
        name,
        description,
        location,
        rating: Number(rating),
        basePrice: 0,
        imageUrl: (images && images.length > 0) ? images[0] : 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
        galleryImages: (images && images.length > 1) ? images.slice(1) : [],
        category: {
          connect: { id: 1 },
        },
      },
    });

    // Attach categories
    if (categories && Array.isArray(categories) && categories.length > 0) {
      const categoryRecords = await this.prisma.category.findMany({
        where: { name: { in: categories.map((c: string) => c.toUpperCase()) as any } },
      });
      if (categoryRecords.length > 0) {
        await this.prisma.hotelCategory.createMany({
          data: categoryRecords.map((cat) => ({ hotelId: hotel.id, categoryId: cat.id })),
        });
      }
    }

    // Create product services
    if (productServices && Array.isArray(productServices) && productServices.length > 0) {
      await this.prisma.productService.createMany({
        data: productServices.map((ps: any) => ({
          hotelId: hotel.id,
          name: ps.name,
          imageUrl: ps.imageUrl || null,
        })),
      });
    }

    // Create offers
    if (offers && Array.isArray(offers) && offers.length > 0) {
      for (const offer of offers) {
        const created = await this.prisma.offer.create({
          data: {
            hotelId: hotel.id,
            title: offer.title,
            description: offer.description || null,
            originalPrice: Number(offer.originalPrice),
            discountType: offer.discountType || 'PERCENTAGE',
            discountValue: Number(offer.discountValue || 0),
            startDate: new Date(offer.startDate),
            endDate: new Date(offer.endDate),
            isActive: offer.isActive ?? true,
          },
        });
        if (offer.services && offer.services.length > 0) {
          await this.prisma.offerService.createMany({
            data: offer.services.map((s: any) => ({
              offerId: created.id,
              name: typeof s === 'string' ? s : s.name,
              price: typeof s === 'string' ? 0 : Number(s.price || 0),
            })),
          });
        }
      }
    }

    // Fetch with all relations
    const fullHotel = await this.prisma.hotel.findUnique({
      where: { id: hotel.id },
      include: {
         category: true,
         hotelCategories: { include: { category: true } },
         rooms: true,
         amenities: { include: { amenity: true } },
         reviews: { select: { rating: true } },
         productServices: true,
         offers: { where: { isActive: true } },
       },
     });

     this.clearHotelCache(hotel.id);
     return this.mapToDTO(fullHotel);
  }

  async updateHotel(id: number, data: any) {
    const {
      name,
      description,
      location,
      rating,
      priceRange,
      amenities,
      images,
      policies,
      categories,
      productServices,
      offers,
    } = data;

    await this.prisma.$transaction(async (tx) => {
      // Update basic fields
      await tx.hotel.update({
        where: { id },
        data: {
          ...(name !== undefined && { name }),
          ...(description !== undefined && { description }),
          ...(location !== undefined && { location }),
          ...(rating !== undefined && { rating: Number(rating) }),
          ...(images !== undefined && images && images.length > 0 && {
            imageUrl: images[0],
            galleryImages: images.slice(1),
          }),
        },
      });

      // Update categories (many-to-many)
      if (categories && Array.isArray(categories)) {
        await tx.hotelCategory.deleteMany({ where: { hotelId: id } });
        const categoryRecords = await tx.category.findMany({
          where: { name: { in: categories.map((c: string) => c.toUpperCase()) as any } },
        });
        if (categoryRecords.length > 0) {
          await tx.hotelCategory.createMany({
            data: categoryRecords.map((cat) => ({ hotelId: id, categoryId: cat.id })),
          });
        }
      }

      // Update product services
      if (productServices && Array.isArray(productServices)) {
        await tx.productService.deleteMany({ where: { hotelId: id } });
        if (productServices.length > 0) {
          await tx.productService.createMany({
            data: productServices.map((ps: any) => ({
              hotelId: id,
              name: ps.name,
              imageUrl: ps.imageUrl || null,
            })),
          });
        }
      }

      // Update offers
      if (offers && Array.isArray(offers)) {
        // Delete existing offers (cascades to offer_services)
        await tx.offer.deleteMany({ where: { hotelId: id } });
        for (const offer of offers) {
          const created = await tx.offer.create({
            data: {
              hotelId: id,
              title: offer.title,
              description: offer.description || null,
              originalPrice: Number(offer.originalPrice),
              discountType: offer.discountType || 'PERCENTAGE',
              discountValue: Number(offer.discountValue || 0),
              startDate: new Date(offer.startDate),
              endDate: new Date(offer.endDate),
              isActive: offer.isActive ?? true,
            },
          });
          if (offer.services && offer.services.length > 0) {
            await tx.offerService.createMany({
              data: offer.services.map((s: any) => ({
                offerId: created.id,
                name: typeof s === 'string' ? s : s.name,
                price: typeof s === 'string' ? 0 : Number(s.price || 0),
              })),
            });
          }
        }
      }
    });

    // Fetch the updated hotel with all relations
    const hotel = await this.prisma.hotel.findUnique({
      where: { id },
      include: {
        category: true,
        hotelCategories: { include: { category: true } },
        rooms: true,
        amenities: { include: { amenity: true } },
        reviews: { select: { rating: true } },
        productServices: true,
        offers: { where: { isActive: true } },
      },
    });

    if (!hotel) throw new NotFoundException('Hotel não encontrado');

    this.clearHotelCache(id);
    return this.mapToDTO(hotel);
  }

  async setThumbnail(id: number, imageIndex: number) {
    const hotel = await this.prisma.hotel.findUnique({
      where: { id },
    });

    if (!hotel) {
      throw new NotFoundException('Hotel não encontrado');
    }

    const galleryImages = (hotel.galleryImages as string[]) || [];
    const allImages = [hotel.imageUrl, ...galleryImages];

    if (imageIndex < 0 || imageIndex >= allImages.length) {
      throw new NotFoundException('Índice de imagem inválido');
    }

    // No change if already the thumbnail
    if (imageIndex === 0) return this.mapToDTO(hotel);

    const newThumbnail = allImages[imageIndex];
    const remaining = allImages.filter((_, i) => i !== imageIndex);

    const updated = await this.prisma.hotel.update({
      where: { id },
      data: {
        imageUrl: newThumbnail,
        galleryImages: remaining,
      },
      include: {
        category: true,
        rooms: true,
        amenities: { include: { amenity: true } },
        pensaoHourlyPrices: true,
        pensaoPrivacyFeatures: true,
        reviews: true,
        productServices: true,
        offers: true,
        hotelCategories: { include: { category: true } },
      },
    });

    this.clearHotelCache(id);
    return this.mapToDTO(updated);
  }

  async deleteHotel(id: number) {
    await this.prisma.hotel.delete({
      where: { id },
    });

    this.clearHotelCache();
  }

  private clearHotelCache(hotelId?: number) {
    this.cache.delPattern('hotels:');
    if (hotelId) {
      this.cache.del(`hotel:${hotelId}`);
    }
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
        hotelCategories: {
          include: { category: true },
        },
        rooms: true,
        amenities: {
          include: { amenity: true },
        },
        reviews: {
          select: { rating: true },
        },
        productServices: true,
        offers: {
          where: { isActive: true },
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
    const { category, amenities, rooms, hotelCategories, reviews, productServices, offers, ...rest } = hotel;

    // Calculate average rating from reviews
    const reviewCount = reviews?.length || 0;
    const averageRating = reviewCount > 0
      ? Number((reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / reviewCount).toFixed(1))
      : null;

    // Convert Decimal to Number
    const rating = Number(hotel.rating);
    const basePrice = Number(hotel.basePrice);

    // Calculate min and max prices from rooms
    const roomPrices = rooms.length > 0 ? rooms.map((r: any) => Number(r.price)) : [basePrice];
    const minPrice = Math.min(...roomPrices);
    const maxPrice = Math.max(...roomPrices);

    // Map rooms with composite IDs
    const mappedRooms: RoomDTO[] = rooms.map((r: any) => ({
      id: `${hotel.id}-${r.id}`,
      type: r.type,
      price: Number(r.price),
      capacity: r.capacity,
    }));

    // Map amenities array (using amenity name)
    const mappedAmenities = amenities.map((a: any) => a.amenity.name);

    // Map categories (multiple categories support)
    const categories = hotelCategories && hotelCategories.length > 0
      ? hotelCategories.map((hc: any) => hc.category.name.toLowerCase())
      : [category.name.toLowerCase()];

    // Map product services with icons
    const mappedProductServices: ProductServiceDTO[] = (productServices || []).map((ps: any) => ({
      id: ps.id,
      name: ps.name,
      icon: this.getIconForService(ps.name),
      imageUrl: ps.imageUrl || undefined,
    }));

    // Map offers
    const mappedOffers: OfferDTO[] = (offers || []).map((o: any) => {
      const discountValue = Number(o.discountValue);
      const discountType = o.discountType || 'PERCENTAGE';
      const discountPercent = discountType === 'PERCENTAGE' ? Number(discountValue) : 0;
      const finalPrice = discountType === 'FIXED'
        ? Number(o.originalPrice) - discountValue
        : Number(o.originalPrice) * (1 - discountValue / 100);

      return {
        id: o.id,
        title: o.title,
        description: o.description || undefined,
        originalPrice: Number(o.originalPrice),
        discountValue,
        discountType,
        discountPercent,
        finalPrice: Math.round(finalPrice),
        startDate: o.startDate?.toISOString() || '',
        endDate: o.endDate?.toISOString() || '',
        isActive: o.isActive,
        services: [],
      };
    });

    // Generate images array from thumbnail + gallery
    const galleryImages = (hotel.galleryImages as string[]) || [];
    const images = [hotel.imageUrl, ...galleryImages];

    // Map distance
    const distance = hotel.distance || null;

    const hotelDTO: HotelDTO = {
      id: hotel.id,
      name: hotel.name,
      location: hotel.location,
      latitude: hotel.latitude ? Number(hotel.latitude) : undefined,
      longitude: hotel.longitude ? Number(hotel.longitude) : undefined,
      rating,
      averageRating,
      reviews: reviewCount || hotel.reviewCount,
      price: minPrice,
      minPrice,
      maxPrice,
      distance,
      image: hotel.imageUrl,
      description: hotel.description,
      amenities: mappedAmenities,
      images,
      rooms: mappedRooms,
      categories,
      category: category.name.toLowerCase(),
      productServices: mappedProductServices,
      offers: mappedOffers,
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
      const roomPrice = minPrice;
      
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

  private getIconForService(serviceName: string): string {
    const iconMap: Record<string, string> = {
      'Wi-Fi': 'wifi',
      'Estacionamento': 'car',
      'Piscina': 'waves',
      'Academia': 'dumbbell',
      'Restaurante': 'utensils',
      'Bar': 'wine',
      'Spa': 'sparkles',
      'Ar Condicionado': 'wind',
      'TV a Cabo': 'tv',
      'Frigobar': 'fridge',
      'Serviço de Quarto': 'bell',
      'Recepção 24h': 'clock',
      'Lavanderia': 'shirt',
      'Business Center': 'briefcase',
      'Sala de Reunião': 'users',
      'transfer': 'car',
      'café da manhã': 'coffee',
      'almoço': 'utensils',
      'jantar': 'moon',
      'massagem': 'hand',
      'spa': 'sparkles',
      'passeio': 'map',
    };
    return iconMap[serviceName] || 'circle';
  }
}
