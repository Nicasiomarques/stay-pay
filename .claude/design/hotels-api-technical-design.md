# TDD: Hotels API Backend - Technical Design

## Overview

The Hotels API Backend is a RESTful API service that provides hotel listing and detail endpoints for the StayGo mobile application. This document outlines the technical architecture, database design, API contracts, and implementation strategy for a production-grade backend replacing the current MirageJS mock server.

**Tech Stack:**
- Runtime: Node.js 20 LTS
- Framework: NestJS
- ORM: Prisma
- Database: PostgreSQL 16
- Validation: class-validator + class-transformer
- Caching: node-cache (in-memory, local cache)
- Documentation: Swagger/OpenAPI
- Testing: Jest
- Containerization: Docker
- Deployment: Railway/Vercel/AWS

---

## System Architecture

### High-Level Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   React Native  │────▶│  Load Balancer  │────▶│   NestJS API    │
│   StayGo App    │     │   (Nginx/Cloud) │     │  (REST + Swagger)│
└─────────────────┘     └─────────────────┘     └────────┬────────┘
                                                       │
                              ┌────────────────────────┼────────────────────────┐
                              │                        │                        │
                       ┌──────▼──────┐        ┌──────▼──────┐        ┌──────▼──────┐
                       │ Hotels API  │        │ Local Cache │        │ PostgreSQL  │
                       │  Modules    │        │ (node-cache)│        │  Database   │
                       └─────────────┘        └─────────────┘        └─────────────┘
```

### Project Structure

```
staygo-api/
├── prisma/
│   ├── schema.prisma          # Prisma schema with models
│   ├── migrations/            # Database migrations
│   └── seed.ts                # Initial data seeding
├── src/
│   ├── config/
│   │   ├── database.config.ts     # Prisma module configuration
│   │   ├── cache.config.ts        # Node-cache configuration
│   │   └── validation.config.ts   # Validation pipe configuration
│   ├── common/
│   │   ├── filters/               # Exception filters
│   │   ├── interceptors/          # Logging, timeout interceptors
│   │   ├── pipes/                 # Custom pipes
│   │   ├── decorators/            # Custom decorators
│   │   └── guards/                # Auth guards (future)
│   ├── modules/
│   │   ├── health/
│   │   │   ├── health.controller.ts
│   │   │   ├── health.service.ts
│   │   │   └── health.module.ts
│   │   └── hotels/
│   │       ├── hotels.controller.ts    # Hotel endpoints
│   │       ├── hotels.service.ts       # Business logic
│   │       ├── hotels.repository.ts    # Data access
│   │       ├── dto/                    # Data Transfer Objects
│   │       │   ├── list-hotels.dto.ts
│   │       │   ├── hotel-detail.dto.ts
│   │       │   └── hotel-response.dto.ts
│   │       └── hotels.module.ts
│   ├── main.ts                 # NestJS application entry point
│   └── app.module.ts           # Root module
├── test/
│   ├── unit/                   # Unit tests (*.spec.ts)
│   ├── e2e/                    # E2E tests (*.e2e-spec.ts)
│   └── jest.e2e.json           # Jest config for E2E
├── docker/
│   ├── Dockerfile
│   └── docker-compose.yml
├── .env.example
├── nest-cli.json              # NestJS CLI configuration
├── tsconfig.json
├── tsconfig.build.json
├── jest.config.js
└── package.json
```

---

## Database Design

### ERD (Entity Relationship Diagram)

```
┌─────────────┐       ┌──────────────────┐       ┌─────────────┐
│   hotels    │       │     rooms        │       │ amenities   │
├─────────────┤       ├──────────────────┤       ├─────────────┤
│ id (PK)     │◄──────│ id (PK)          │       │ id (PK)     │
│ name        │       │ hotel_id (FK)    │       │ name        │
│ location    │       │ type             │       │ icon        │
│ rating      │       │ price            │       │ description │
│ reviews     │       │ capacity         │       └─────────────┘
│ base_price  │       └──────────────────┘              │
│ distance    │                                         │
│ image_url   │       ┌──────────────────┐              │
│ description │       │ hotel_amenities  │              │
│ category_id │◄──────├──────────────────┤              │
│ created_at  │       │ hotel_id (FK)    │              │
│ updated_at  │       │ amenity_id (FK)  │──────────────┘
└─────────────┘       └──────────────────┘
       │
       │
┌──────────────┐
│  categories  │
├──────────────┤
│ id (PK)      │
│ name         │
│ description  │
└──────────────┘
```

### Prisma Schema

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Category {
  HOTEL
  PENSAO
  LUXURY
  RESORT
  INN
  BUDGET
  BOUTIQUE
  BUSINESS
}

model Category {
  id        Int      @id @default(autoincrement())
  name      Category @unique
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  hotels    Hotel[]

  @@map("categories")
}

model Hotel {
  id          Int      @id @default(autoincrement())
  name        String
  location    String
  rating      Decimal  @db.Decimal(2, 1)
  reviews     Int      @default(0)
  basePrice   Decimal  @map("base_price") @db.Decimal(10, 2)
  distance    String?
  imageUrl    String   @map("image_url")
  description String?   @db.Text
  categoryId  Int      @map("category_id")
  category    Category @relation(fields: [categoryId], references: [id])

  // Pensão-specific fields (nullable)
  roomTheme      String?        @map("room_theme")
  availability   String?        @map("availability")
  pensaoAmenities Json?         @map("pensao_amenities") // Array<string>

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  rooms     Room[]
  amenities HotelAmenity[]

  @@index([location])
  @@index([basePrice])
  @@index([rating])
  @@index([categoryId])
  @@map("hotels")
}

model Room {
  id        Int    @id @default(autoincrement())
  hotelId   Int    @map("hotel_id")
  type      String
  price     Decimal @db.Decimal(10, 2)
  capacity  Int

  hotel Hotel @relation(fields: [hotelId], references: [id], onDelete: Cascade)

  @@index([hotelId])
  @@map("rooms")
}

model Amenity {
  id          Int      @id @default(autoincrement())
  name        String   @unique
  icon        String
  description String?

  createdAt DateTime @default(now()) @map("created_at")

  hotels HotelAmenity[]

  @@map("amenities")
}

model HotelAmenity {
  hotelId   Int @map("hotel_id")
  amenityId Int @map("amenity_id")

  hotel   Hotel   @relation(fields: [hotelId], references: [id], onDelete: Cascade)
  amenity Amenity @relation(fields: [amenityId], references: [id], onDelete: Cascade)

  @@id([hotelId, amenityId])
  @@map("hotel_amenities")
}

model PensaoHourlyPrice {
  id        Int   @id @default(autoincrement())
  hotelId   Int   @map("hotel_id")
  duration  Int   // Hours: 2, 4, 6, 8, 12
  price     Decimal @db.Decimal(10, 2)

  hotel Hotel @relation(fields: [hotelId], references: [id], onDelete: Cascade)

  @@unique([hotelId, duration])
  @@index([hotelId])
  @@map("pensao_hourly_prices")
}

model PensaoPrivacyFeature {
  id       Int    @id @default(autoincrement())
  hotelId  Int    @map("hotel_id")
  feature  String // discrete-entrance, auto-checkin, private-garage

  hotel Hotel @relation(fields: [hotelId], references: [id], onDelete: Cascade)

  @@unique([hotelId, feature])
  @@index([hotelId])
  @@map("pensao_privacy_features")
}
```

### Database Indexes

```sql
-- Composite indexes for common queries
CREATE INDEX idx_hotels_location_rating ON hotels(location, rating DESC);
CREATE INDEX idx_hotels_category_price ON hotels(category_id, base_price);
CREATE INDEX idx_hotels_price_range ON hotels(base_price);
CREATE INDEX idx_rooms_capacity ON rooms(capacity);

-- Full text search for location/name search
CREATE INDEX idx_hotels_name_search ON hotels USING gin(to_tsvector('portuguese', name));
CREATE INDEX idx_hotels_location_search ON hotels USING gin(to_tsvector('portuguese', location));
```

---

## API Contract

### Base URL
- Production: `https://api.staygo.ao/v1`
- Development: `http://localhost:3000/api`

### Common Response Headers

```typescript
{
  "Content-Type": "application/json",
  "X-Request-ID": "uuid",
  "X-Response-Time": "123ms"
}
```

### Error Response Format

```typescript
interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: Record<string, string[]>;
  };
}
```

---

### GET /api/hotels

**Description:** List hotels with filters and pagination

**Query Parameters:**

| Parameter | Type | Description | Required | Default |
|-----------|------|-------------|----------|---------|
| location | string | Search by city or hotel name | No | - |
| minPrice | number | Minimum price (AOA) | No | - |
| maxPrice | number | Maximum price (AOA) | No | - |
| minRating | number | Minimum rating (0-5) | No | - |
| guests | number | Minimum guest capacity | No | - |
| amenities | string[] | Filter by amenities (comma-separated) | No | - |
| categories | string[] | Filter by categories (comma-separated) | No | - |
| sortBy | string | Sort order: price-asc, price-desc, rating, distance | No | rating |
| page | number | Page number | No | 1 |
| limit | number | Items per page (max 50) | No | 10 |

**Response (200 OK):**

```typescript
interface HotelsListResponse {
  hotels: HotelDTO[];
  meta: {
    total: number;
    page: number;
    perPage: number;
    totalPages: number;
  };
}

interface HotelDTO {
  id: number;
  name: string;
  location: string;
  rating: number;
  reviews: number;
  price: number; // Minimum room price
  distance: string;
  image: string;
  description: string;
  amenities: string[];
  images: string[];
  rooms: RoomDTO[];
  category: string;
  pensaoDetails?: PensaoDetailsDTO;
}

interface RoomDTO {
  id: string;
  type: string;
  price: number;
  capacity: number;
}

interface PensaoDetailsDTO {
  hourlyPrices: { duration: number; price: number }[];
  privacyFeatures: string[];
  roomTheme?: string;
  pensaoAmenities: string[];
  availability: string;
}
```

**Validation Rules (class-validator):**

```typescript
// src/modules/hotels/dto/list-hotels.dto.ts
import { IsString, IsNumber, IsOptional, Min, Max, IsArray, IsEnum, IsInt } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export enum SortByEnum {
  PRICE_ASC = 'price-asc',
  PRICE_DESC = 'price-desc',
  RATING = 'rating',
  DISTANCE = 'distance',
}

export class ListHotelsDto {
  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ description: 'Search by city or hotel name' })
  location?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @ApiPropertyOptional({ description: 'Minimum price (AOA)', minimum: 0 })
  minPrice?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @ApiPropertyOptional({ description: 'Maximum price (AOA)', minimum: 0 })
  maxPrice?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(5)
  @ApiPropertyOptional({ description: 'Minimum rating (0-5)', minimum: 0, maximum: 5 })
  minRating?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @IsInt()
  @Min(1)
  @ApiPropertyOptional({ description: 'Minimum guest capacity', minimum: 1 })
  guests?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ApiPropertyOptional({ description: 'Filter by amenities', type: [String] })
  amenities?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ApiPropertyOptional({ description: 'Filter by categories', type: [String] })
  categories?: string[];

  @IsOptional()
  @IsEnum(SortByEnum)
  @ApiPropertyOptional({ description: 'Sort order', enum: SortByEnum })
  sortBy?: SortByEnum;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @IsInt()
  @Min(1)
  @ApiPropertyOptional({ description: 'Page number', minimum: 1, default: 1 })
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @IsInt()
  @Min(1)
  @Max(50)
  @ApiPropertyOptional({ description: 'Items per page', minimum: 1, maximum: 50, default: 10 })
  limit?: number = 10;
}
```

**Example Request:**
```http
GET /api/hotels?location=Luanda&minPrice=100000&maxPrice=200000&amenities=wifi,pool&page=1&limit=10
```

---

### GET /api/hotels/:id

**Description:** Get complete details of a specific hotel

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| id | number | Unique hotel identifier |

**Response (200 OK):**

```typescript
interface HotelDetailResponse {
  hotel: HotelDTO; // Same structure as HotelDTO above
}
```

**Response (404 Not Found):**

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Hotel não encontrado"
  }
}
```

**Validation Rules:**

```typescript
export const hotelDetailSchema = z.object({
  id: z.coerce.number().int().positive(),
});
```

---

### GET /health

**Description:** Health check endpoint for monitoring

**Response (200 OK):**

```typescript
interface HealthResponse {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  services: {
    database: 'up' | 'down';
    cache: 'up' | 'down';
  };
  version: string;
}
```

---

## API Documentation (Swagger/OpenAPI)

### Swagger Configuration

```typescript
// src/config/swagger.config.ts
export const swaggerConfig = {
  title: 'StayGo Hotels API',
  description: 'API para busca e detalhes de hotéis',
  version: '1.0',
  tag: 'hotels',
};

// src/main.ts
import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = new DocumentBuilder()
    .setTitle('StayGo Hotels API')
    .setDescription('API para busca e detalhes de hotéis do StayGo')
    .setVersion('1.0')
    .addTag('hotels', 'Operações relacionadas a hotéis')
    .addTag('health', 'Verificação de saúde da API')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(3000);
}
bootstrap();
```

### Accessing Swagger UI

- **Local**: http://localhost:3000/api/docs
- **Production**: https://api.staygo.ao/api/docs

### Swagger JSON Export

- **JSON**: http://localhost:3000/api/docs-json
- Can be used for client SDK generation

---

## Component Architecture

### Layered Architecture Pattern (NestJS Modules)

```
┌─────────────────────────────────────────────────────────────┐
│                    Presentation Layer                       │
│  (Controllers + DTOs + Swagger/OpenAPI)                     │
└────────────────────────┬────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────┐
│                     Business Layer                          │
│  (Services + Validation + Caching)                          │
└────────────────────────┬────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────┐
│                  Data Access Layer                          │
│  (Repositories + Prisma ORM)                                │
└────────────────────────┬────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────┐
│                    Database Layer                           │
│  (PostgreSQL)                                               │
└─────────────────────────────────────────────────────────────┘
```

**NestJS Module Structure:**
- **Controllers**: Handle HTTP requests, use Swagger decorators for docs
- **DTOs**: Data Transfer Objects with class-validator decorators
- **Services**: Business logic, caching with node-cache
- **Repositories**: Data access via Prisma
- **Modules**: Encapsulate related components together

### Hotels Controller (NestJS + Swagger)

```typescript
// src/modules/hotels/hotels.controller.ts
import { Controller, Get, Query, Param, ParseIntPipe, UsePipes } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { HotelsService } from './hotels.service';
import { ListHotelsDto } from './dto/list-hotels.dto';
import { HotelResponseDto } from './dto/hotel-response.dto';

@ApiTags('Hotels')
@Controller('hotels')
export class HotelsController {
  constructor(private readonly hotelsService: HotelsService) {}

  @Get()
  @ApiOperation({ summary: 'List all hotels with filters' })
  @ApiResponse({ status: 200, description: 'Hotels retrieved successfully', type: HotelResponseDto })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiQuery({ name: 'location', required: false, type: String })
  @ApiQuery({ name: 'minPrice', required: false, type: Number })
  @ApiQuery({ name: 'maxPrice', required: false, type: Number })
  @ApiQuery({ name: 'minRating', required: false, type: Number })
  @ApiQuery({ name: 'guests', required: false, type: Number })
  @ApiQuery({ name: 'amenities', required: false, type: [String] })
  @ApiQuery({ name: 'categories', required: false, type: [String] })
  @ApiQuery({ name: 'sortBy', required: false, enum: ['price-asc', 'price-desc', 'rating', 'distance'] })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async findAll(@Query() query: ListHotelsDto) {
    return this.hotelsService.getHotels(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get hotel details by ID' })
  @ApiResponse({ status: 200, description: 'Hotel retrieved successfully', type: HotelResponseDto })
  @ApiResponse({ status: 404, description: 'Hotel not found' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.hotelsService.getHotelById(id);
  }
}
```

### Hotels Service (NestJS + node-cache)

```typescript
// src/modules/hotels/hotels.service.ts
import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../../config/prisma/prisma.service';
import { CacheService } from '../../config/cache/cache.service';
import { ListHotelsDto } from './dto/list-hotels.dto';
import { HotelResponseDto } from './dto/hotel-response.dto';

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
    return response;
  }

  async getHotelById(id: number) {
    const cacheKey = `hotel:${id}`;
    const cached = this.cache.get(cacheKey);

    if (cached) {
      return cached;
    }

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
    return hotelDTO;
  }

  private async findHotels(filters: any, skip: number, limit: number) {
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

  private async countHotels(filters: any) {
    return this.prisma.hotel.count({
      where: this.buildWhereClause(filters),
    });
  }

  private buildWhereClause(filters: any) {
    const where: any = {};

    if (filters.location) {
      where.OR = [
        { location: { contains: filters.location, mode: 'insensitive' } },
        { name: { contains: filters.location, mode: 'insensitive' } },
      ];
    }

    if (filters.minPrice || filters.maxPrice) {
      where.basePrice = {};
      if (filters.minPrice) where.basePrice.gte = filters.minPrice;
      if (filters.maxPrice) where.basePrice.lte = filters.maxPrice;
    }

    if (filters.minRating) {
      where.rating = { gte: filters.minRating };
    }

    if (filters.guests) {
      where.rooms = {
        some: { capacity: { gte: filters.guests } },
      };
    }

    if (filters.amenities?.length) {
      where.amenities = {
        some: {
          amenity: {
            name: { in: filters.amenities },
          },
        },
      };
    }

    if (filters.categories?.length) {
      where.category = {
        name: { in: filters.categories.map((c: string) => c.toUpperCase()) },
      };
    }

    return where;
  }

  private buildOrderBy(sortBy?: string) {
    const orderMap: Record<string, any> = {
      'price-asc': { basePrice: 'asc' },
      'price-desc': { basePrice: 'desc' },
      rating: { rating: 'desc' },
      distance: { distance: 'asc' },
    };
    return orderMap[sortBy || 'rating'];
  }

  private buildCacheKey(query: ListHotelsDto): string {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          value.forEach(v => params.append(key, String(v)));
        } else {
          params.append(key, String(value));
        }
      }
    });
    return `hotels:${params.toString()}`;
  }

  private mapToDTOs(hotels: any[]) {
    return hotels.map(h => this.mapToDTO(h));
  }

  private mapToDTO(hotel: any) {
    const { category, amenities, rooms, pensaoAmenities, ...rest } = hotel;

    const pensaoDetails = category.name === 'PENSAO'
      ? {
          hourlyPrices: hotel.pensaoHourlyPrices?.map((p: any) => ({
            duration: p.duration,
            price: Number(p.price),
          })) || [],
          privacyFeatures: hotel.pensaoPrivacyFeatures?.map((p: any) => p.feature) || [],
          roomTheme: hotel.roomTheme,
          pensaoAmenities: pensaoAmenities || [],
          availability: hotel.availability || '24h',
        }
      : undefined;

    return {
      ...rest,
      category: category.name.toLowerCase(),
      price: rooms.length > 0 ? Math.min(...rooms.map((r: any) => Number(r.price))) : 0,
      amenities: amenities.map((a: any) => a.amenity.name),
      rooms: rooms.map((r: any) => ({
        id: `${hotel.id}-${r.id}`,
        type: r.type,
        price: Number(r.price),
        capacity: r.capacity,
      })),
      pensaoDetails,
    };
  }
}
```

### Cache Service (node-cache - Local In-Memory)

```typescript
// src/config/cache/cache.service.ts
import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import * as NodeCache from 'node-cache';

@Injectable()
export class CacheService implements OnModuleInit {
  private readonly cache: NodeCache;
  private readonly logger = new Logger(CacheService.name);

  constructor() {
    // TTL in seconds, checkperiod in seconds (for automatic deletion)
    this.cache = new NodeCache({
      stdTTL: 300, // 5 minutes default TTL
      checkperiod: 320, // Check for expired keys every 320 seconds
      useClones: false, // Performance optimization
    });
  }

  onModuleInit() {
    this.logger.log('Local cache initialized (node-cache)');
  }

  get<T>(key: string): T | undefined {
    return this.cache.get<T>(key);
  }

  set<T>(key: string, value: T, ttl?: number): boolean {
    return this.cache.set(key, value, ttl);
  }

  del(key: string): number {
    return this.cache.del(key);
  }

  delPattern(pattern: string): void {
    const keys = this.cache.keys();
    const matchingKeys = keys.filter(key => key.includes(pattern));
    if (matchingKeys.length > 0) {
      this.cache.del(matchingKeys);
    }
  }

  flushAll(): void {
    this.cache.flushAll();
  }

  getStats(): NodeCache.Stats {
    return this.cache.getStats();
  }
}
```

---

## State Management & Caching Strategy

### Caching Layer (node-cache)

**Phase 1: Local In-Memory Cache**
- Uses `node-cache` for in-memory caching
- TTL: 5 minutes (300 seconds) default
- Automatic cleanup of expired entries
- No external dependencies required

**Cache Key Patterns:**
```
hotels:{query_string}        # List queries
hotel:{id}                  # Hotel detail
destinations                # Destinations list
featured                    # Featured hotels
```

**Cache Invalidation:**
```typescript
// On hotel update/delete
this.cacheService.del(`hotel:${hotelId}`);
this.cacheService.delPattern('hotels:*');
```

**Future Phase 2: Distributed Cache (Optional)**
- Can be upgraded to Redis for multi-instance deployments
- CacheService abstraction allows easy swapping
- Same interface, different backend

---

## Security Considerations

### Rate Limiting

```typescript
// src/middleware/rateLimiter.ts
import rateLimit from 'express-rate-limit';

export const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // 100 requests per minute
  message: {
    error: {
      code: 'TOO_MANY_REQUESTS',
      message: 'Muitas requisições. Tente novamente em alguns instantes.',
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export const hotelListLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 50, // Stricter limit for list endpoint
});
```

### CORS Configuration

```typescript
// src/app.ts
import cors from 'cors';

app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
  methods: ['GET', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
```

### Input Validation

```typescript
// Using Zod for schema validation
import { z } from 'zod';
import { RequestHandler } from 'express';

export const validate = (schema: z.ZodSchema): RequestHandler => {
  return (req, res, next) => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Parâmetros inválidos fornecidos',
          details: result.error.flatten().fieldErrors,
        },
      });
    }
    req.query = result.data as any;
    next();
  };
};
```

### SQL Injection Protection

- Prisma ORM provides automatic parameterization
- No raw SQL queries used
- Zod schema validation for all inputs

---

## Performance Optimization

### Database Query Optimization

```typescript
// Use select instead of include when not needed
const hotels = await prisma.hotel.findMany({
  select: {
    id: true,
    name: true,
    location: true,
    rating: true,
    price: true,
    // ... only needed fields
  },
});

// Use cursor-based pagination for large datasets
const hotels = await prisma.hotel.findMany({
  cursor: { id: lastId },
  take: limit,
});
```

### Response Compression

```typescript
import compression from 'compression';
app.use(compression({ threshold: 1024 }));
```

### Connection Pooling

```typescript
// Prisma connection pool
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
  log: ['query', 'error', 'warn'],
});

// Connection pool configuration
await prisma.$connect();
```

---

## Testing Strategy

### Unit Tests

```typescript
// tests/unit/hotels.service.test.ts
import { HotelsService } from '../../src/services/hotels.service';
import { prisma } from '../../src/config/database';
import { cacheService } from '../../src/services/cache.service';

describe('HotelsService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getHotels', () => {
    it('should return paginated hotels list', async () => {
      const mockHotels = [{ id: 1, name: 'Test Hotel' }];
      prisma.hotel.findMany = jest.fn().mockResolvedValue(mockHotels);
      prisma.hotel.count = jest.fn().mockResolvedValue(1);

      const result = await hotelsService.getHotels({ page: 1, limit: 10 });

      expect(result.hotels).toHaveLength(1);
      expect(result.meta.page).toBe(1);
    });

    it('should use cache when available', async () => {
      const cachedData = { hotels: [], meta: { total: 0, page: 1, perPage: 10, totalPages: 0 } };
      jest.spyOn(cacheService, 'get').mockResolvedValue(cachedData);

      const result = await hotelsService.getHotels({ page: 1, limit: 10 });

      expect(result).toEqual(cachedData);
    });
  });
});
```

### Integration Tests

```typescript
// tests/integration/hotels.api.test.ts
import request from 'supertest';
import app from '../../src/app';
import { prisma } from '../../src/config/database';

describe('Hotels API', () => {
  let hotelId: number;

  beforeAll(async () => {
    // Setup test database
  });

  afterAll(async () => {
    // Cleanup
    await prisma.hotel.deleteMany();
  });

  describe('GET /api/hotels', () => {
    it('should return 200 and list of hotels', async () => {
      const response = await request(app)
        .get('/api/hotels')
        .expect(200);

      expect(response.body).toHaveProperty('hotels');
      expect(response.body).toHaveProperty('meta');
    });

    it('should filter by location', async () => {
      const response = await request(app)
        .get('/api/hotels?location=Luanda')
        .expect(200);

      expect(response.body.hotels).toBeDefined();
    });

    it('should validate invalid parameters', async () => {
      await request(app)
        .get('/api/hotels?page=-1')
        .expect(400);
    });
  });

  describe('GET /api/hotels/:id', () => {
    it('should return 200 and hotel details', async () => {
      const response = await request(app)
        .get('/api/hotels/1')
        .expect(200);

      expect(response.body.hotel).toBeDefined();
    });

    it('should return 404 for non-existent hotel', async () => {
      await request(app)
        .get('/api/hotels/999999')
        .expect(404);
    });
  });
});
```

---

## Deployment Considerations

### Environment Variables

```bash
# .env.example
NODE_ENV=production
PORT=3000

# Database
DATABASE_URL="postgresql://user:password@host:5432/staygo?schema=public"

# CORS
ALLOWED_ORIGINS="https://staygo.ao,https://*.staygo.ao"

# Logging
LOG_LEVEL="info"

# App
API_VERSION="1.0.0"

# Cache (local - node-cache)
CACHE_TTL=300
```

### Docker Configuration

```dockerfile
# docker/Dockerfile
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

FROM node:20-alpine

WORKDIR /app

COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma

EXPOSE 3000

CMD ["node", "dist/index.js"]
```

```yaml
# docker/docker-compose.yml
version: '3.8'

services:
  api:
    build:
      context: ..
      dockerfile: docker/Dockerfile
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://postgres:password@db:5432/staygo
    depends_on:
      - db

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: staygo
      POSTGRES_PASSWORD: password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

volumes:
  postgres_data:
```

### Deployment Platforms

#### Railway (Recommended)

```yaml
# railway.json
{
  "build": {
    "builder": "NIXPACKS"
  },
  "deploy": {
    "startCommand": "node dist/index.js",
    "healthcheckPath": "/health"
  }
}
```

#### AWS ECS

```yaml
# ecs-task-definition.json
{
  "containerDefinitions": [
    {
      "name": "staygo-api",
      "image": "staygo-api:latest",
      "portMappings": [{ "containerPort": 3000 }],
      "environment": [
        { "name": "NODE_ENV", "value": "production" }
      ],
      "memory": 512,
      "cpu": 256
    }
  ]
}
```

### CI/CD Pipeline

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci
      - run: npm test

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: railwayapp/cli@v3
        with:
          railway-token: ${{ secrets.RAILWAY_TOKEN }}
          command: up --service=staygo-api
```

---

## Monitoring & Logging

### Structured Logging

```typescript
// src/utils/logger.ts
import winston from 'winston';

export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  defaultMeta: { service: 'staygo-api' },
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
});
```

### Health Check

```typescript
// src/modules/health/health.controller.ts
import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { HealthService } from './health.service';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({ summary: 'Health check endpoint' })
  check() {
    return this.healthService.check();
  }
}

// src/modules/health/health.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../config/prisma/prisma.service';

@Injectable()
export class HealthService {
  constructor(private readonly prisma: PrismaService) {}

  async check() {
    const checks = await Promise.allSettled([
      this.prisma.$queryRaw`SELECT 1`, // Database check
    ]);

    const isHealthy = checks.every(r => r.status === 'fulfilled');

    return {
      status: isHealthy ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      services: {
        database: checks[0].status === 'fulfilled' ? 'up' : 'down',
      },
      version: process.env.npm_package_version || '1.0.0',
    };
  }
}
```

---

## Implementation Strategy

### Phase 1: Foundation (Week 1)
1. NestJS project setup with CLI
2. Prisma schema definition
3. Database migrations setup
4. Environment configuration
5. Module structure setup

### Phase 2: Core API (Week 2)
1. Hotels module creation
2. Hotels service with repository pattern
3. Hotels controller with decorators
4. DTOs with class-validator
5. Exception filters

### Phase 3: Features (Week 3)
1. Filtering implementation
2. Pagination logic
3. Sorting functionality
4. Local cache service (node-cache)
5. Throttler/rate limiting

### Phase 4: Testing & Quality (Week 4)
1. Unit tests for services
2. E2E tests for endpoints
3. Test coverage > 80%
4. Swagger documentation complete
5. Performance testing

### Phase 5: Deployment (Week 5)
1. Docker configuration
2. CI/CD pipeline setup
3. Staging deployment
4. Production deployment
5. Monitoring setup

---

## Migration Path from MirageJS

### Data Migration

```typescript
// scripts/migrate-from-mirage.ts
import { prisma } from '../src/config/database';

// Read MirageJS seed data and insert into PostgreSQL
async function migrateHotels() {
  const mirageData = require('../src/mocks/seeds');

  for (const hotel of mirageData.hotels) {
    await prisma.hotel.create({
      data: {
        name: hotel.name,
        location: hotel.location,
        rating: hotel.rating,
        reviews: hotel.reviews,
        basePrice: hotel.price,
        distance: hotel.distance,
        imageUrl: hotel.image,
        description: hotel.description,
        category: {
          connectOrCreate: {
            where: { name: hotel.category?.toUpperCase() || 'HOTEL' },
            create: { name: hotel.category?.toUpperCase() || 'HOTEL' },
          },
        },
        rooms: {
          create: hotel.rooms.map((r: any) => ({
            type: r.type,
            price: r.price,
            capacity: r.capacity,
          })),
        },
        amenities: {
          create: hotel.amenities.map((a: string) => ({
            amenity: {
              connectOrCreate: {
                where: { name: a },
                create: { name: a, icon: 'default' },
              },
            },
          })),
        },
      },
    });
  }
}

migrateHotels();
```

### Frontend Migration Steps

1. Update `HttpClient` base URL from mock server to production API
2. Keep existing DTO interfaces (compatible with API responses)
3. No changes needed to `HotelGateway` - same contract
4. Remove MirageJS dependency in production builds

---

## Future Considerations

### Scalability
- Read replicas for high query volume
- CDN for hotel images
- Database sharding for multi-region deployment

### Additional Features
- Real-time availability updates (WebSockets)
- Geospatial search (PostGIS)
- Personalized recommendations (ML)
- GraphQL API alternative

### Internationalization
- Multi-language support (PT, EN)
- Localized pricing display
- Timezone handling

---

## References

- NestJS: https://nestjs.com/
- Prisma: https://www.prisma.io/
- class-validator: https://github.com/typestack/class-validator
- node-cache: https://github.com/mpneuried/node-cache
- Swagger/OpenAPI: https://swagger.io/
- PostgreSQL: https://www.postgresql.org/
- Railway: https://railway.app/

---

**Document Version:** 1.0
**Last Updated:** 2026-05-10
**Author:** Architect Agent
**Status:** ✅ Implemented
**Implementation Date:** 2026-05-10
**Status:** ✅ Implemented
