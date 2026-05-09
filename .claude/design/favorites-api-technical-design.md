# TDD: Favorites API Backend - Technical Design

## Overview

The Favorites API Backend is a RESTful API service that provides hotel favorites management for the StayGo mobile application. This document outlines the technical architecture, database design, API contracts, and implementation strategy for the favorites feature.

**Tech Stack:**
- Runtime: Node.js 20 LTS
- Framework: NestJS
- ORM: Prisma
- Database: PostgreSQL 16
- Validation: class-validator + class-transformer
- Caching: node-cache (in-memory, local cache)
- Documentation: Swagger/OpenAPI
- Testing: Jest
- Authentication: JWT (passport-jwt)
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
                       │ Favorites   │        │ Local Cache │        │ PostgreSQL  │
                       │   API       │        │ (node-cache)│        │  Database   │
                       │  Modules    │        └─────────────┘        └─────────────┘
                       └─────────────┘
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
│   │   ├── validation.config.ts   # Validation pipe configuration
│   │   └── jwt.config.ts          # JWT configuration
│   ├── common/
│   │   ├── filters/               # Exception filters
│   │   ├── interceptors/          # Logging, timeout interceptors
│   │   ├── guards/                # JWT auth guard
│   │   ├── decorators/           # Current user decorator
│   │   └── pipes/                 # Custom pipes
│   ├── modules/
│   │   ├── health/
│   │   ├── hotels/
│   │   ├── reviews/
│   │   └── favorites/
│   │       ├── favorites.controller.ts   # Favorites endpoints
│   │       ├── favorites.service.ts      # Business logic
│   │       ├── favorites.module.ts      # Module definition
│   │       └── dto/
│   │           ├── create-favorite.dto.ts
│   │           ├── list-favorites.dto.ts
│   │           └── favorite-response.dto.ts
│   ├── main.ts                 # NestJS application entry point
│   └── app.module.ts           # Root module
├── test/
│   ├── unit/                   # Unit tests (*.spec.ts)
│   ├── e2e/                   # E2E tests (*.e2e-spec.ts)
│   └── jest.e2e.json          # Jest config for E2E
├── docker/
├── .env.example
├── nest-cli.json
├── tsconfig.json
└── package.json
```

---

## Database Design

### ERD (Entity Relationship Diagram)

```
┌─────────────┐       ┌──────────────────┐       ┌─────────────┐
│   hotels    │       │     favorites    │       │   users     │
├─────────────┤       ├──────────────────┤       ├─────────────┤
│ id (PK)     │◄──────│ id (PK)          │       │ id (PK)     │
│ name        │       │ user_id (FK)     │◄──────│ email       │
│ location    │       │ hotel_id (FK)    │       │ name        │
│ rating      │       │ created_at       │       │ password    │
│ reviews     │       │                  │       │ avatar      │
│ base_price  │       │ UNIQUE(user_id,  │       │ created_at  │
│ distance    │       │  hotel_id)       │       └─────────────┘
│ image_url   │       └──────────────────┘
│ category_id │
└─────────────┘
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

// User model (extend existing auth model)
model User {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  name      String
  password   String
  avatar     String?
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  reviews   Review[]
  favorites Favorite[]

  @@map("users")
}

// Favorite model - stores user hotel favorites
model Favorite {
  id        Int      @id @default(autoincrement())
  userId    Int      @map("user_id")
  hotelId   Int      @map("hotel_id")

  createdAt DateTime @default(now()) @map("created_at")

  hotel Hotel   @relation(fields: [hotelId], references: [id], onDelete: Cascade)
  user  User    @relation(fields: [userId], references: [id], onDelete: Cascade)

  // Unique constraint: one favorite per user per hotel
  @@unique([userId, hotelId])
  @@index([userId])
  @@index([hotelId])
  @@index([createdAt])
  @@map("favorites")
}

// Relation back to Hotel (in existing schema)
model Hotel {
  id          Int      @id @default(autoincrement())
  name        String
  location    String
  rating      Decimal  @db.Decimal(2, 1)
  reviews     Int      @default(0)
  basePrice   Decimal  @map("base_price") @db.Decimal(10, 2)
  distance    String?
  imageUrl    String   @map("image_url")
  description String?  @db.Text
  categoryId  Int      @map("category_id")
  category    Category @relation(fields: [categoryId], references: [id])

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  rooms      Room[]
  amenities  HotelAmenity[]
  favorites  Favorite[]

  @@index([location])
  @@index([basePrice])
  @@index([rating])
  @@index([categoryId])
  @@map("hotels")
}

// ... existing models (Category, Room, Amenity, HotelAmenity, etc.)
```

### Database Indexes

```sql
-- Indexes for favorites table
CREATE INDEX idx_favorites_user_id ON favorites(user_id);
CREATE INDEX idx_favorites_hotel_id ON favorites(hotel_id);
CREATE INDEX idx_favorites_created_at ON favorites(created_at DESC);

-- Composite index for user + ordered by created_at (for list queries)
CREATE INDEX idx_favorites_user_created ON favorites(user_id, created_at DESC);

-- Unique constraint (enforced by DB)
-- UNIQUE(user_id, hotel_id) - enforced via Prisma @@unique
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

### POST /api/favorites

**Description:** Add a hotel to user's favorites (Authenticated)

**Headers:**

| Header | Description | Required |
|--------|-------------|----------|
| Authorization | JWT token (Bearer) | Yes |

**Request Body:**

```typescript
interface CreateFavoriteDto {
  hotelId: number;
}
```

**Validation Rules:**
- `hotelId`: integer, required, minimum 1
- Hotel must exist in the database

**Response (201 Created):**

```typescript
interface FavoriteResponse {
  favorite: {
    id: number;
    userId: number;
    hotelId: number;
    createdAt: string;
    hotel: {
      id: number;
      name: string;
      location: string;
      rating: number;
      price: number;
      image: string;
    };
  };
}
```

**Response (400 Bad Request):**

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Parâmetros inválidos fornecidos",
    "details": {
      "hotelId": ["O ID do hotel é obrigatório"]
    }
  }
}
```

**Response (401 Unauthorized):**

```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Autenticação necessária para realizar esta operação"
  }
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

**Response (409 Conflict):**

```json
{
  "error": {
    "code": "CONFLICT",
    "message": "Este hotel já está nos seus favoritos"
  }
}
```

---

### DELETE /api/favorites/:hotelId

**Description:** Remove a hotel from user's favorites (Authenticated)

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| hotelId | number | Unique hotel identifier |

**Headers:**

| Header | Description | Required |
|--------|-------------|----------|
| Authorization | JWT token (Bearer) | Yes |

**Response (204 No Content):**
- No response body

**Response (401 Unauthorized):**

```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Autenticação necessária para realizar esta operação"
  }
}
```

**Response (404 Not Found):**

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Hotel não encontrado nos favoritos"
  }
}
```

---

### GET /api/favorites

**Description:** Get user's favorites list with pagination (Authenticated)

**Query Parameters:**

| Parameter | Type | Description | Required | Default |
|-----------|------|-------------|----------|---------|
| page | number | Page number | No | 1 |
| limit | number | Items per page (max 50) | No | 10 |

**Headers:**

| Header | Description | Required |
|--------|-------------|----------|
| Authorization | JWT token (Bearer) | Yes |

**Response (200 OK):**

```typescript
interface FavoritesListResponse {
  favorites: FavoriteDTO[];
  meta: {
    total: number;
    page: number;
    perPage: number;
    totalPages: number;
  };
}

interface FavoriteDTO {
  id: number;
  createdAt: string;
  hotel: {
    id: number;
    name: string;
    location: string;
    rating: number;
    reviews: number;
    price: number;
    distance: string;
    image: string;
    description: string;
    amenities: string[];
    category: string;
  };
}
```

**Response (200 OK - No Favorites):**

```json
{
  "favorites": [],
  "meta": {
    "total": 0,
    "page": 1,
    "perPage": 10,
    "totalPages": 0
  }
}
```

**Response (401 Unauthorized):**

```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Autenticação necessária para realizar esta operação"
  }
}
```

---

### GET /api/favorites/check/:hotelId

**Description:** Check if a hotel is favorited by the user (Authenticated)

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| hotelId | number | Unique hotel identifier |

**Headers:**

| Header | Description | Required |
|--------|-------------|----------|
| Authorization | JWT token (Bearer) | Yes |

**Response (200 OK - Favorited):**

```json
{
  "hotelId": 1,
  "isFavorited": true
}
```

**Response (200 OK - Not Favorited):**

```json
{
  "hotelId": 1,
  "isFavorited": false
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

**Response (401 Unauthorized):**

```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Autenticação necessária para realizar esta operação"
  }
}
```

---

## DTOs with class-validator

### CreateFavoriteDto

```typescript
// src/modules/favorites/dto/create-favorite.dto.ts
import { IsInt, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateFavoriteDto {
  @ApiProperty({ 
    description: 'Hotel ID to add to favorites', 
    example: 1,
    minimum: 1
  })
  @IsInt({ message: 'O ID do hotel deve ser um número inteiro' })
  @Min(1, { message: 'O ID do hotel é obrigatório' })
  hotelId: number;
}
```

### ListFavoritesDto

```typescript
// src/modules/favorites/dto/list-favorites.dto.ts
import { IsOptional, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class ListFavoritesDto {
  @ApiPropertyOptional({ description: 'Page number', minimum: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ description: 'Items per page', minimum: 1, maximum: 50, default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number = 10;
}
```

### FavoriteResponseDto

```typescript
// src/modules/favorites/dto/favorite-response.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class HotelSummaryDto {
  @ApiProperty({ description: 'Hotel ID' })
  id: number;

  @ApiProperty({ description: 'Hotel name' })
  name: string;

  @ApiProperty({ description: 'Hotel location' })
  location: string;

  @ApiProperty({ description: 'Hotel rating' })
  rating: number;

  @ApiProperty({ description: 'Number of reviews' })
  reviews: number;

  @ApiProperty({ description: 'Hotel price (AOA)' })
  price: number;

  @ApiProperty({ description: 'Distance from center' })
  distance: string;

  @ApiProperty({ description: 'Hotel image URL' })
  image: string;

  @ApiProperty({ description: 'Hotel description' })
  description: string;

  @ApiProperty({ description: 'Hotel amenities', type: [String] })
  amenities: string[];

  @ApiProperty({ description: 'Hotel category' })
  category: string;
}

class FavoriteDto {
  @ApiProperty({ description: 'Favorite ID' })
  id: number;

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt: string;

  @ApiProperty({ description: 'Favorited hotel', type: HotelSummaryDto })
  hotel: HotelSummaryDto;
}

export class FavoritesListResponseDto {
  @ApiProperty({ description: 'List of favorites', type: [FavoriteDto] })
  favorites: FavoriteDto[];

  @ApiProperty({ description: 'Pagination metadata' })
  meta: {
    total: number;
    page: number;
    perPage: number;
    totalPages: number;
  };
}

export class FavoriteResponseDto {
  @ApiProperty({ description: 'Created favorite', type: FavoriteDto })
  favorite: FavoriteDto;
}

export class FavoriteCheckResponseDto {
  @ApiProperty({ description: 'Hotel ID' })
  hotelId: number;

  @ApiProperty({ description: 'Is favorited status' })
  isFavorited: boolean;
}
```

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
│  (Services + Validation + Caching + Authorization)          │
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

### JWT Authentication Setup (Reusing existing configuration)

```typescript
// src/config/jwt/jwt.strategy.ts
import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'staygo-secret-key',
    });
  }

  async validate(payload: any) {
    return { 
      id: payload.sub, 
      email: payload.email, 
      name: payload.name 
    };
  }
}

// src/config/jwt/jwt-auth.guard.ts
import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    return super.canActivate(context);
  }
}

// src/common/decorators/current-user.decorator.ts
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
```

### Favorites Controller (NestJS + Swagger)

```typescript
// src/modules/favorites/favorites.controller.ts
import { 
  Controller, 
  Get, 
  Post, 
  Delete, 
  Body, 
  Param, 
  Query, 
  UseGuards,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBearerAuth } from '@nestjs/swagger';
import { FavoritesService } from './favorites.service';
import { CreateFavoriteDto } from './dto/create-favorite.dto';
import { ListFavoritesDto } from './dto/list-favorites.dto';
import { 
  FavoritesListResponseDto, 
  FavoriteResponseDto,
  FavoriteCheckResponseDto 
} from './dto/favorite-response.dto';
import { JwtAuthGuard } from '../../config/jwt/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Favorites')
@Controller('favorites')
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Add a hotel to favorites' })
  @ApiResponse({ status: 201, description: 'Favorite created successfully', type: FavoriteResponseDto })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Hotel not found' })
  @ApiResponse({ status: 409, description: 'Hotel already favorited' })
  async create(
    @Body() createFavoriteDto: CreateFavoriteDto,
    @CurrentUser() user: any,
  ): Promise<FavoriteResponseDto> {
    return this.favoritesService.addFavorite(createFavoriteDto.hotelId, user.id);
  }

  @Delete(':hotelId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove a hotel from favorites' })
  @ApiResponse({ status: 204, description: 'Favorite removed successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Favorite not found' })
  @ApiParam({ name: 'hotelId', description: 'Hotel ID', type: Number })
  async remove(
    @Param('hotelId', ParseIntPipe) hotelId: number,
    @CurrentUser() user: any,
  ): Promise<void> {
    return this.favoritesService.removeFavorite(hotelId, user.id);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user favorites list' })
  @ApiResponse({ status: 200, description: 'Favorites retrieved successfully', type: FavoritesListResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async findAll(
    @Query() query: ListFavoritesDto,
    @CurrentUser() user: any,
  ): Promise<FavoritesListResponseDto> {
    return this.favoritesService.getFavorites(user.id, query);
  }

  @Get('check/:hotelId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Check if hotel is favorited' })
  @ApiResponse({ status: 200, description: 'Check completed successfully', type: FavoriteCheckResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Hotel not found' })
  @ApiParam({ name: 'hotelId', description: 'Hotel ID', type: Number })
  async check(
    @Param('hotelId', ParseIntPipe) hotelId: number,
    @CurrentUser() user: any,
  ): Promise<FavoriteCheckResponseDto> {
    return this.favoritesService.checkFavorite(hotelId, user.id);
  }
}
```

### Favorites Service (NestJS + node-cache)

```typescript
// src/modules/favorites/favorites.service.ts
import { 
  Injectable, 
  NotFoundException, 
  ConflictException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../config/prisma/prisma.service';
import { CacheService } from '../../config/cache/cache.service';
import { CreateFavoriteDto } from './dto/create-favorite.dto';
import { ListFavoritesDto } from './dto/list-favorites.dto';
import { 
  FavoritesListResponseDto, 
  FavoriteResponseDto,
  FavoriteCheckResponseDto 
} from './dto/favorite-response.dto';

@Injectable()
export class FavoritesService {
  private readonly logger = new Logger(FavoritesService.name);
  private readonly CACHE_TTL_FAVORITES = 30; // 30 seconds as per PRD

  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  async addFavorite(hotelId: number, userId: number): Promise<FavoriteResponseDto> {
    // Check if hotel exists
    const hotelExists = await this.prisma.hotel.findUnique({
      where: { id: hotelId },
      select: { id: true },
    });

    if (!hotelExists) {
      throw new NotFoundException('Hotel não encontrado');
    }

    // Check if already favorited
    const existingFavorite = await this.prisma.favorite.findUnique({
      where: {
        userId_hotelId: {
          userId,
          hotelId,
        },
      },
    });

    if (existingFavorite) {
      throw new ConflictException('Este hotel já está nos seus favoritos');
    }

    const favorite = await this.prisma.favorite.create({
      data: {
        userId,
        hotelId,
      },
      include: {
        hotel: {
          include: {
            category: true,
            amenities: {
              include: {
                amenity: true,
              },
            },
            rooms: {
              take: 1,
              orderBy: { price: 'asc' },
            },
          },
        },
      },
    });

    // Invalidate user favorites cache
    this.cache.delPattern(`favorites:user:${userId}:*`);

    return { favorite: this.mapToDTO(favorite) };
  }

  async removeFavorite(hotelId: number, userId: number): Promise<void> {
    const favorite = await this.prisma.favorite.findUnique({
      where: {
        userId_hotelId: {
          userId,
          hotelId,
        },
      },
    });

    if (!favorite) {
      throw new NotFoundException('Hotel não encontrado nos favoritos');
    }

    await this.prisma.favorite.delete({
      where: { id: favorite.id },
    });

    // Invalidate user favorites cache
    this.cache.delPattern(`favorites:user:${userId}:*`);
  }

  async getFavorites(userId: number, query: ListFavoritesDto): Promise<FavoritesListResponseDto> {
    const cacheKey = `favorites:user:${userId}:${JSON.stringify(query)}`;
    const cached = this.cache.get<FavoritesListResponseDto>(cacheKey);

    if (cached) {
      this.logger.debug(`Cache hit for favorites:user:${userId}`);
      return cached;
    }

    const { page = 1, limit = 10 } = query;
    const skip = (page - 1) * limit;

    const [favorites, total] = await Promise.all([
      this.prisma.favorite.findMany({
        where: { userId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          hotel: {
            include: {
              category: true,
              amenities: {
                include: {
                  amenity: true,
                },
              },
              rooms: {
                take: 1,
                orderBy: { price: 'asc' },
              },
            },
          },
        },
      }),
      this.prisma.favorite.count({ where: { userId } }),
    ]);

    const response: FavoritesListResponseDto = {
      favorites: this.mapToDTOs(favorites),
      meta: {
        total,
        page,
        perPage: limit,
        totalPages: Math.ceil(total / limit),
      },
    };

    this.cache.set(cacheKey, response, this.CACHE_TTL_FAVORITES);
    return response;
  }

  async checkFavorite(hotelId: number, userId: number): Promise<FavoriteCheckResponseDto> {
    // Check if hotel exists
    const hotelExists = await this.prisma.hotel.findUnique({
      where: { id: hotelId },
      select: { id: true },
    });

    if (!hotelExists) {
      throw new NotFoundException('Hotel não encontrado');
    }

    const favorite = await this.prisma.favorite.findUnique({
      where: {
        userId_hotelId: {
          userId,
          hotelId,
        },
      },
    });

    return {
      hotelId,
      isFavorited: !!favorite,
    };
  }

  private mapToDTOs(favorites: any[]): any[] {
    return favorites.map(f => this.mapToDTO(f));
  }

  private mapToDTO(favorite: any): any {
    const { category, amenities, rooms } = favorite.hotel;

    return {
      id: favorite.id,
      createdAt: favorite.createdAt.toISOString(),
      hotel: {
        id: favorite.hotel.id,
        name: favorite.hotel.name,
        location: favorite.hotel.location,
        rating: Number(favorite.hotel.rating),
        reviews: favorite.hotel.reviews,
        price: rooms.length > 0 ? Number(rooms[0].price) : Number(favorite.hotel.basePrice),
        distance: favorite.hotel.distance || '',
        image: favorite.hotel.imageUrl,
        description: favorite.hotel.description || '',
        amenities: amenities.map((a: any) => a.amenity.name),
        category: category.name.toLowerCase(),
      },
    };
  }
}
```

### Favorites Module

```typescript
// src/modules/favorites/favorites.module.ts
import { Module } from '@nestjs/common';
import { FavoritesController } from './favorites.controller';
import { FavoritesService } from './favorites.service';
import { PrismaModule } from '../../config/prisma/prisma.module';
import { CacheModule } from '../../config/cache/cache.module';
import { JwtModule } from '../../config/jwt/jwt.module';

@Module({
  imports: [PrismaModule, CacheModule, JwtModule],
  controllers: [FavoritesController],
  providers: [FavoritesService],
  exports: [FavoritesService],
})
export class FavoritesModule {}
```

---

## Cache Strategy

### Cache Configuration

**TTL Settings:**
- Favorites list cache: 30 seconds (as per PRD requirement)
- Favorite check cache: Not cached (single fetch)
- Note: Short TTL ensures quick sync between devices

**Cache Key Patterns:**
```
favorites:user:{userId}:{query_params}   # User favorites list with pagination
```

**Cache Invalidation Strategy:**
```typescript
// On favorite creation
this.cache.delPattern(`favorites:user:${userId}:*`);

// On favorite removal
this.cache.delPattern(`favorites:user:${userId}:*`);
```

**Rationale:**
- TTL of 30 seconds per PRD for instant sync between devices
- Cache invalidation on write operations maintains consistency
- Pattern-based deletion handles pagination variants
- No cache for check endpoint to ensure real-time status

---

## Security Considerations

### JWT Authentication

```typescript
// src/config/jwt/jwt.module.ts
import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './jwt.strategy';

@Module({
  imports: [PassportModule.register({ defaultStrategy: 'jwt' })],
  providers: [JwtStrategy],
  exports: [PassportModule],
})
export class JwtModule {}
```

### Authorization Checks

**Ownership Verification (implicit via userId from JWT):**
```typescript
// All operations use userId from JWT token
// Users can only manage their own favorites
// No additional ownership check needed as userId comes from authenticated token
```

### Rate Limiting

```typescript
// More restrictive rate limiting for favorite creation
// src/common/throttler/throttler.module.ts
import { ThrottlerModule } from '@nestjs/throttler';

@Module({
  imports: [
    ThrottlerModule.forRoot([
      {
        name: 'short',
        ttl: 60000, // 1 minute
        limit: 50,  // 50 requests per minute for favorite creation (as per PRD)
      },
      {
        name: 'medium',
        ttl: 60000,
        limit: 100, // 100 requests per minute for general endpoints
      },
    ]),
  ],
})
export class ThrottlerConfigModule {}
```

### Input Validation

All DTOs use class-validator with Portuguese error messages:
- hotelId: integer, minimum 1, required
- Pagination: page >= 1, limit 1-50

---

## Error Handling

### Exception Filter (Reusing existing)

```typescript
// src/common/filters/http-exception.filter.ts
import { 
  ExceptionFilter, 
  Catch, 
  ArgumentsHost, 
  HttpException, 
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Erro interno no servidor. Tente novamente mais tarde.';
    let code = 'INTERNAL_ERROR';
    let details: any = undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'object') {
        const responseObj = exceptionResponse as any;
        message = responseObj.message || message;
        code = responseObj.error || code;
        details = responseObj.details;
      } else {
        message = exceptionResponse as string;
      }
    }

    // Map NestJS exceptions to Portuguese codes
    if (exception instanceof NotFoundException) {
      code = 'NOT_FOUND';
      message = 'Recurso não encontrado';
    } else if (exception instanceof BadRequestException) {
      code = 'VALIDATION_ERROR';
      message = 'Parâmetros inválidos fornecidos';
    } else if (exception instanceof UnauthorizedException) {
      code = 'UNAUTHORIZED';
      message = 'Autenticação necessária para realizar esta operação';
    } else if (exception instanceof ForbiddenException) {
      code = 'FORBIDDEN';
      message = 'Você não tem permissão para gerenciar este favorito';
    } else if (exception instanceof ConflictException) {
      code = 'CONFLICT';
      message = 'Conflito de dados';
    }

    const errorResponse = {
      error: {
        code,
        message,
        ...(details && { details }),
      },
    };

    this.logger.error(
      `${request.method} ${request.url} - ${status} - ${message}`,
      exception instanceof Error ? exception.stack : undefined,
    );

    response.status(status).json(errorResponse);
  }
}
```

### Error Messages (Portuguese - Per PRD)

| Code | Status | Message |
|------|--------|---------|
| VALIDATION_ERROR | 400 | Parâmetros inválidos fornecidos |
| UNAUTHORIZED | 401 | Autenticação necessária para realizar esta operação |
| FORBIDDEN | 403 | Você não tem permissão para gerenciar este favorito |
| NOT_FOUND | 404 | Hotel não encontrado / Hotel não encontrado nos favoritos |
| CONFLICT | 409 | Este hotel já está nos seus favoritos |
| INTERNAL_ERROR | 500 | Erro interno no servidor. Tente novamente mais tarde. |

---

## Testing Strategy

### Unit Tests

```typescript
// src/modules/favorites/favorites.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { FavoritesService } from './favorites.service';
import { PrismaService } from '../../config/prisma/prisma.service';
import { CacheService } from '../../config/cache/cache.service';
import { NotFoundException, ConflictException } from '@nestjs/common';

describe('FavoritesService', () => {
  let service: FavoritesService;
  let prisma: any;
  let cache: any;

  beforeEach(async () => {
    prisma = {
      hotel: { findUnique: jest.fn() },
      favorite: {
        findUnique: jest.fn(),
        findMany: jest.fn(),
        count: jest.fn(),
        create: jest.fn(),
        delete: jest.fn(),
      },
    };

    cache = {
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
      delPattern: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FavoritesService,
        { provide: PrismaService, useValue: prisma },
        { provide: CacheService, useValue: cache },
      ],
    }).compile();

    service = module.get<FavoritesService>(FavoritesService);
  });

  describe('addFavorite', () => {
    it('should add a hotel to favorites', async () => {
      prisma.hotel.findUnique.mockResolvedValue({ id: 1 });
      prisma.favorite.findUnique.mockResolvedValue(null);
      prisma.favorite.create.mockResolvedValue({
        id: 1,
        userId: 1,
        hotelId: 1,
        createdAt: new Date(),
        hotel: { id: 1, name: 'Test Hotel', location: 'Luanda', rating: 4.5, reviews: 100, basePrice: 50000, imageUrl: 'http://test.com', description: 'Test', distance: '1km', category: { name: 'HOTEL' }, amenities: [], rooms: [{ price: 50000 }] }
      });

      const result = await service.addFavorite(1, 1);

      expect(result.favorite).toBeDefined();
    });

    it('should throw NotFoundException when hotel does not exist', async () => {
      prisma.hotel.findUnique.mockResolvedValue(null);

      await expect(service.addFavorite(999, 1)).rejects.toThrow(NotFoundException);
    });

    it('should throw ConflictException when hotel already favorited', async () => {
      prisma.hotel.findUnique.mockResolvedValue({ id: 1 });
      prisma.favorite.findUnique.mockResolvedValue({ id: 1 });

      await expect(service.addFavorite(1, 1)).rejects.toThrow(ConflictException);
    });
  });

  describe('removeFavorite', () => {
    it('should remove a hotel from favorites', async () => {
      prisma.favorite.findUnique.mockResolvedValue({ id: 1, userId: 1, hotelId: 1 });
      prisma.favorite.delete.mockResolvedValue({});

      await expect(service.removeFavorite(1, 1)).resolves.toBeUndefined();
    });

    it('should throw NotFoundException when favorite does not exist', async () => {
      prisma.favorite.findUnique.mockResolvedValue(null);

      await expect(service.removeFavorite(1, 1)).rejects.toThrow(NotFoundException);
    });
  });

  describe('getFavorites', () => {
    it('should return paginated favorites list', async () => {
      prisma.favorite.findMany.mockResolvedValue([
        { id: 1, createdAt: new Date(), hotel: { id: 1, name: 'Test Hotel', location: 'Luanda', rating: 4.5, reviews: 100, basePrice: 50000, imageUrl: 'http://test.com', description: 'Test', distance: '1km', category: { name: 'HOTEL' }, amenities: [], rooms: [{ price: 50000 }] } }
      ]);
      prisma.favorite.count.mockResolvedValue(1);

      const result = await service.getFavorites(1, { page: 1, limit: 10 });

      expect(result.favorites).toHaveLength(1);
      expect(result.meta.total).toBe(1);
    });

    it('should use cache when available', async () => {
      const cachedData = { favorites: [], meta: { total: 0, page: 1, perPage: 10, totalPages: 0 } };
      cache.get.mockResolvedValue(cachedData);

      const result = await service.getFavorites(1, { page: 1, limit: 10 });

      expect(result).toEqual(cachedData);
    });

    it('should return empty list when no favorites', async () => {
      prisma.favorite.findMany.mockResolvedValue([]);
      prisma.favorite.count.mockResolvedValue(0);

      const result = await service.getFavorites(1, { page: 1, limit: 10 });

      expect(result.favorites).toHaveLength(0);
      expect(result.meta.total).toBe(0);
    });
  });

  describe('checkFavorite', () => {
    it('should return true when hotel is favorited', async () => {
      prisma.hotel.findUnique.mockResolvedValue({ id: 1 });
      prisma.favorite.findUnique.mockResolvedValue({ id: 1 });

      const result = await service.checkFavorite(1, 1);

      expect(result.isFavorited).toBe(true);
    });

    it('should return false when hotel is not favorited', async () => {
      prisma.hotel.findUnique.mockResolvedValue({ id: 1 });
      prisma.favorite.findUnique.mockResolvedValue(null);

      const result = await service.checkFavorite(1, 1);

      expect(result.isFavorited).toBe(false);
    });

    it('should throw NotFoundException when hotel does not exist', async () => {
      prisma.hotel.findUnique.mockResolvedValue(null);

      await expect(service.checkFavorite(999, 1)).rejects.toThrow(NotFoundException);
    });
  });
});
```

### Integration Tests

```typescript
// test/e2e/favorites.e2e-spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { AppModule } from '../../src/app.module';
import * as request from 'supertest';

describe('Favorites API (e2e)', () => {
  let app: INestApplication;
  let token: string;
  let hotelId = 1;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ transform: true }));
    await app.init();

    // Login to get token (simplified)
    const loginResponse = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'test@example.com', password: 'password123' });
    
    token = loginResponse.body.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /api/favorites', () => {
    it('should create a favorite with valid token', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/favorites')
        .set('Authorization', `Bearer ${token}`)
        .send({ hotelId })
        .expect(201);

      expect(response.body).toHaveProperty('favorite');
    });

    it('should return 401 without token', async () => {
      await request(app.getHttpServer())
        .post('/api/favorites')
        .send({ hotelId })
        .expect(401);
    });

    it('should return 404 for non-existent hotel', async () => {
      await request(app.getHttpServer())
        .post('/api/favorites')
        .set('Authorization', `Bearer ${token}`)
        .send({ hotelId: 999999 })
        .expect(404);
    });

    it('should return 409 for duplicate favorite', async () => {
      await request(app.getHttpServer())
        .post('/api/favorites')
        .set('Authorization', `Bearer ${token}`)
        .send({ hotelId })
        .expect(409);
    });

    it('should return 400 for invalid hotelId', async () => {
      await request(app.getHttpServer())
        .post('/api/favorites')
        .set('Authorization', `Bearer ${token}`)
        .send({ hotelId: 0 })
        .expect(400);
    });
  });

  describe('DELETE /api/favorites/:hotelId', () => {
    it('should delete favorite with valid token', async () => {
      await request(app.getHttpServer())
        .delete(`/api/favorites/${hotelId}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(204);
    });

    it('should return 401 without token', async () => {
      await request(app.getHttpServer())
        .delete(`/api/favorites/${hotelId}`)
        .expect(401);
    });

    it('should return 404 for non-existent favorite', async () => {
      await request(app.getHttpServer())
        .delete(`/api/favorites/${hotelId}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(404);
    });
  });

  describe('GET /api/favorites', () => {
    it('should return 200 and list of favorites', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/favorites')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveProperty('favorites');
      expect(response.body).toHaveProperty('meta');
    });

    it('should return 401 without token', async () => {
      await request(app.getHttpServer())
        .get('/api/favorites')
        .expect(401);
    });

    it('should return empty list when no favorites', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/favorites')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body.favorites).toHaveLength(0);
      expect(response.body.meta.total).toBe(0);
    });

    it('should support pagination', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/favorites?page=1&limit=10')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body.meta.page).toBe(1);
      expect(response.body.meta.perPage).toBe(10);
    });
  });

  describe('GET /api/favorites/check/:hotelId', () => {
    it('should return isFavorited: false for non-favorited hotel', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/favorites/check/${hotelId}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body.isFavorited).toBe(false);
    });

    it('should return isFavorited: true for favorited hotel', async () => {
      // First add to favorites
      await request(app.getHttpServer())
        .post('/api/favorites')
        .set('Authorization', `Bearer ${token}`)
        .send({ hotelId });

      const response = await request(app.getHttpServer())
        .get(`/api/favorites/check/${hotelId}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body.isFavorited).toBe(true);
    });

    it('should return 401 without token', async () => {
      await request(app.getHttpServer())
        .get(`/api/favorites/check/${hotelId}`)
        .expect(401);
    });

    it('should return 404 for non-existent hotel', async () => {
      await request(app.getHttpServer())
        .get('/api/favorites/check/999999')
        .set('Authorization', `Bearer ${token}`)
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

# JWT
JWT_SECRET="your-super-secret-jwt-key"
JWT_EXPIRATION="7d"

# CORS
ALLOWED_ORIGINS="https://staygo.ao,https://*.staygo.ao"

# Logging
LOG_LEVEL="info"

# App
API_VERSION="1.0.0"

# Cache
CACHE_TTL_FAVORITES=30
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

CMD ["node", "dist/main.js"]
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

### Railway Configuration

```json
// railway.json
{
  "build": {
    "builder": "NIXPACKS"
  },
  "deploy": {
    "startCommand": "node dist/main.js",
    "healthcheckPath": "/health"
  }
}
```

### CI/CD Pipeline

```yaml
# .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [main, develop]
  pull_request:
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
      - run: npm run lint
      - run: npm run test:cov

  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v4
      - uses: railwayapp/cli@v3
        with:
          railway-token: ${{ secrets.RAILWAY_TOKEN }}
          command: up --service=staygo-api
```

---

## Implementation Strategy

### Phase 1: Database Layer
1. Add Favorite model to Prisma schema
2. Add relation to existing User model
3. Create database migration
4. Update seed script (optional - no default favorites)

### Phase 2: Configuration Layer
1. Reuse existing JWT configuration (already implemented)
2. Reuse existing Prisma module (already implemented)
3. Reuse existing Cache module (already implemented)
4. Configure rate limiting for favorites (50 req/min)

### Phase 3: Favorites Module
1. Create DTOs (Create, List, Response)
2. Create FavoritesService with caching
3. Create FavoritesController with Swagger
4. Create FavoritesModule
5. Update AppModule

### Phase 4: Testing
1. Unit tests for FavoritesService
2. Unit tests for FavoritesController
3. E2E tests for all endpoints
4. Integration tests with Hotels API

### Phase 5: Deployment
1. Docker configuration
2. CI/CD pipeline setup
3. Environment configuration
4. Production deployment

### Dependencies
- Reviews API must be implemented first (for User model)
- Hotels API must be implemented first (for Hotel model and category/amenities)
- JWT authentication must be ready (from Auth module)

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
  defaultMeta: { service: 'staygo-api', module: 'favorites' },
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
});
```

### Request Logging

```typescript
// src/common/interceptors/logging.interceptor.ts
import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Logger } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url } = request;
    const now = Date.now();

    return next.handle().pipe(
      tap(() => {
        const response = context.switchToHttp().getResponse();
        this.logger.log(`${method} ${url} ${response.statusCode} - ${Date.now() - now}ms`);
      }),
    );
  }
}
```

---

## Future Considerations

### Scalability
- Read replicas for high query volume
- Redis for distributed caching in multi-instance deployment
- Database indexing optimization

### Additional Features
- Bulk favorite operations
- Favorite notifications
- Export favorites list
- Favorite-based recommendations

### Analytics
- Favorite trends over time
- Most favorited hotels
- User favorite patterns

---

## References

- NestJS: https://nestjs.com/
- Prisma: https://www.prisma.io/
- class-validator: https://github.com/typestack/class-validator
- passport-jwt: https://github.com/mikenicholson/passport-jwt
- node-cache: https://github.com/mpneuried/node-cache
- Swagger/OpenAPI: https://swagger.io/
- PostgreSQL: https://www.postgresql.org/
- Railway: https://railway.app/

---

**Document Version:** 1.0
**Last Updated:** 2026-05-09
**Author:** Architect Agent
**Status:** Ready for Implementation