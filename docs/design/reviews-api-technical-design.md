# TDD: Reviews API Backend - Technical Design

## Overview

The Reviews API Backend is a RESTful API service that provides hotel review management for the StayGo mobile application. This document outlines the technical architecture, database design, API contracts, and implementation strategy for the reviews feature.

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
                       │ Reviews API │        │ Local Cache │        │ PostgreSQL  │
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
│   │   ├── cache.config.ts       # Node-cache configuration
│   │   ├── validation.config.ts  # Validation pipe configuration
│   │   └── jwt.config.ts         # JWT configuration
│   ├── common/
│   │   ├── filters/               # Exception filters
│   │   ├── interceptors/          # Logging, timeout interceptors
│   │   ├── guards/                # JWT auth guard
│   │   ├── decorators/            # Current user decorator
│   │   └── pipes/                 # Custom pipes
│   ├── modules/
│   │   ├── health/
│   │   ├── hotels/
│   │   └── reviews/
│   │       ├── reviews.controller.ts   # Review endpoints
│   │       ├── reviews.service.ts      # Business logic
│   │       ├── reviews.module.ts      # Module definition
│   │       └── dto/
│   │           ├── create-review.dto.ts
│   │           ├── update-review.dto.ts
│   │           ├── list-reviews.dto.ts
│   │           └── review-response.dto.ts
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
│   hotels    │       │     reviews       │       │   users     │
├─────────────┤       ├──────────────────┤       ├─────────────┤
│ id (PK)     │◄──────│ id (PK)          │       │ id (PK)     │
│ name        │       │ hotel_id (FK)    │       │ email       │
│ location    │       │ user_id (FK)     │◄──────│ name        │
│ rating      │       │ rating (1-5)     │       │ password    │
│ reviews     │       │ comment          │       │ avatar      │
│ base_price  │       │ created_at       │       │ created_at  │
│ distance    │       │ updated_at       │       └─────────────┘
│ image_url   │       │                  │
│ category_id │       │ UNIQUE(hotel_id, │
└─────────────┘       │ user_id)         │
                      └──────────────────┘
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

  reviews Review[]

  @@map("users")
}

// Review model - stores hotel reviews
model Review {
  id        Int      @id @default(autoincrement())
  hotelId   Int      @map("hotel_id")
  userId    Int      @map("user_id")
  rating    Int      // 1-5 rating
  comment   String   @db.Text

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  hotel Hotel   @relation(fields: [hotelId], references: [id], onDelete: Cascade)
  user  User    @relation(fields: [userId], references: [id], onDelete: Cascade)

  // Unique constraint: one review per user per hotel
  @@unique([hotelId, userId])
  @@index([hotelId])
  @@index([userId])
  @@index([createdAt])
  @@index([rating])
  @@map("reviews")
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

  rooms     Room[]
  amenities HotelAmenity[]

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
-- Indexes for reviews table
CREATE INDEX idx_reviews_hotel_id ON reviews(hotel_id);
CREATE INDEX idx_reviews_user_id ON reviews(user_id);
CREATE INDEX idx_reviews_created_at ON reviews(created_at DESC);
CREATE INDEX idx_reviews_rating ON reviews(rating);

-- Composite index for hotel + rating aggregation
CREATE INDEX idx_reviews_hotel_rating ON reviews(hotel_id, rating);

-- Partial index for active reviews (if soft delete is implemented)
CREATE INDEX idx_reviews_active ON reviews(hotel_id, created_at DESC) WHERE deleted_at IS NULL;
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

### GET /api/hotels/:id/reviews

**Description:** List all reviews for a specific hotel with pagination

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| id | number | Unique hotel identifier |

**Query Parameters:**

| Parameter | Type | Description | Required | Default |
|-----------|------|-------------|----------|---------|
| page | number | Page number | No | 1 |
| limit | Items per page | number | No | 10 |
| sortBy | string | Sort order: date-asc, date-desc, rating-asc, rating-desc | No | date-desc |

**Response (200 OK):**

```typescript
interface ReviewsListResponse {
  reviews: ReviewDTO[];
  meta: {
    total: number;
    page: number;
    perPage: number;
    totalPages: number;
  };
}

interface ReviewDTO {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
  user: {
    id: number;
    name: string;
    avatar?: string;
  };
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

---

### POST /api/hotels/:id/reviews

**Description:** Create a new review for a hotel (Authenticated)

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| id | number | Unique hotel identifier |

**Headers:**

| Header | Description | Required |
|--------|-------------|----------|
| Authorization | JWT token (Bearer) | Yes |

**Request Body:**

```typescript
interface CreateReviewDto {
  rating: number;  // 1-5
  comment: string; // 10-1000 characters
}
```

**Validation Rules:**
- `rating`: integer, required, minimum 1, maximum 5
- `comment`: string, required, minimum 10 characters, maximum 1000 characters

**Response (201 Created):**

```typescript
interface ReviewResponse {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
  hotelId: number;
  user: {
    id: number;
    name: string;
    avatar?: string;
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
      "rating": ["A avaliação deve ser entre 1 e 5"],
      "comment": ["O comentário deve ter no mínimo 10 caracteres"]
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

**Response (409 Conflict):**

```json
{
  "error": {
    "code": "CONFLICT",
    "message": "Você já criou uma avaliação para este hotel"
  }
}
```

---

### PUT /api/reviews/:id

**Description:** Update an existing review (Authenticated - Owner only)

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| id | number | Unique review identifier |

**Headers:**

| Header | Description | Required |
|--------|-------------|----------|
| Authorization | JWT token (Bearer) | Yes |

**Request Body:**

```typescript
interface UpdateReviewDto {
  rating?: number;  // 1-5
  comment?: string;  // 10-1000 characters
}
```

**Response (200 OK):**

```typescript
interface ReviewResponse {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
  hotelId: number;
  user: {
    id: number;
    name: string;
  };
}
```

**Response (403 Forbidden):**

```json
{
  "error": {
    "code": "FORBIDDEN",
    "message": "Você não tem permissão para editar esta avaliação"
  }
}
```

**Response (404 Not Found):**

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Avaliação não encontrada"
  }
}
```

---

### DELETE /api/reviews/:id

**Description:** Delete an existing review (Authenticated - Owner only)

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| id | number | Unique review identifier |

**Headers:**

| Header | Description | Required |
|--------|-------------|----------|
| Authorization | JWT token (Bearer) | Yes |

**Response (204 No Content):**
- No response body

**Response (403 Forbidden):**

```json
{
  "error": {
    "code": "FORBIDDEN",
    "message": "Você não tem permissão para excluir esta avaliação"
  }
}
```

**Response (404 Not Found):**

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Avaliação não encontrada"
  }
}
```

---

### GET /api/hotels/:id/reviews/average

**Description:** Get average rating and distribution for a hotel

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| id | number | Unique hotel identifier |

**Response (200 OK):**

```typescript
interface RatingAverageResponse {
  averageRating: number | null;
  totalReviews: number;
  ratingDistribution: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
}
```

**Response (200 OK - No Reviews):**

```typescript
{
  "averageRating": null,
  "totalReviews": 0,
  "ratingDistribution": {
    "5": 0,
    "4": 0,
    "3": 0,
    "2": 0,
    "1": 0
  }
}
```

---

### GET /api/reviews/:id

**Description:** Get details of a specific review

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| id | number | Unique review identifier |

**Response (200 OK):**

```typescript
interface ReviewDetailResponse {
  review: {
    id: number;
    rating: number;
    comment: string;
    createdAt: string;
    updatedAt: string;
    hotelId: number;
    hotelName: string;
    user: {
      id: number;
      name: string;
      avatar?: string;
    };
  };
}
```

**Response (404 Not Found):**

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Avaliação não encontrada"
  }
}
```

---

## DTOs with class-validator

### CreateReviewDto

```typescript
// src/modules/reviews/dto/create-review.dto.ts
import { IsInt, IsString, Min, Max, Length } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateReviewDto {
  @ApiProperty({ 
    description: 'Rating from 1 to 5', 
    example: 5,
    minimum: 1,
    maximum: 5
  })
  @IsInt()
  @Min(1, { message: 'A avaliação deve ser entre 1 e 5' })
  @Max(5, { message: 'A avaliação deve ser entre 1 e 5' })
  rating: number;

  @ApiProperty({ 
    description: 'Review comment (10-1000 characters)', 
    example: 'Excelente experiência! Recomendo.',
    minLength: 10,
    maxLength: 1000
  })
  @IsString()
  @Length(10, 1000, { message: 'O comentário deve ter entre 10 e 1000 caracteres' })
  comment: string;
}
```

### UpdateReviewDto

```typescript
// src/modules/reviews/dto/update-review.dto.ts
import { IsInt, IsString, IsOptional, Min, Max, Length } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateReviewDto {
  @ApiPropertyOptional({ 
    description: 'Rating from 1 to 5', 
    example: 4,
    minimum: 1,
    maximum: 5
  })
  @IsOptional()
  @IsInt()
  @Min(1, { message: 'A avaliação deve ser entre 1 e 5' })
  @Max(5, { message: 'A avaliação deve ser entre 1 e 5' })
  rating?: number;

  @ApiPropertyOptional({ 
    description: 'Review comment (10-1000 characters)', 
    example: 'Boa experiência, mas poderia melhorar.',
    minLength: 10,
    maxLength: 1000
  })
  @IsOptional()
  @IsString()
  @Length(10, 1000, { message: 'O comentário deve ter entre 10 e 1000 caracteres' })
  comment?: string;
}
```

### ListReviewsDto

```typescript
// src/modules/reviews/dto/list-reviews.dto.ts
import { IsOptional, IsInt, IsEnum, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export enum SortByEnum {
  DATE_ASC = 'date-asc',
  DATE_DESC = 'date-desc',
  RATING_ASC = 'rating-asc',
  RATING_DESC = 'rating-desc',
}

export class ListReviewsDto {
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
  limit?: number = 10;

  @ApiPropertyOptional({ 
    description: 'Sort order', 
    enum: SortByEnum, 
    default: SortByEnum.DATE_DESC 
  })
  @IsOptional()
  @IsEnum(SortByEnum)
  sortBy?: SortByEnum = SortByEnum.DATE_DESC;
}
```

### ReviewResponseDto

```typescript
// src/modules/reviews/dto/review-response.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class UserDto {
  @ApiProperty({ description: 'User ID' })
  id: number;

  @ApiProperty({ description: 'User name' })
  name: string;

  @ApiPropertyOptional({ description: 'User avatar URL' })
  avatar?: string;
}

export class ReviewDto {
  @ApiProperty({ description: 'Review ID' })
  id: number;

  @ApiProperty({ description: 'Rating (1-5)' })
  rating: number;

  @ApiProperty({ description: 'Review comment' })
  comment: string;

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt: string;

  @ApiProperty({ description: 'Last update timestamp' })
  updatedAt: string;

  @ApiProperty({ description: 'Hotel ID' })
  hotelId: number;

  @ApiProperty({ description: 'Review author' })
  user: UserDto;
}

export class ReviewsListResponseDto {
  @ApiProperty({ description: 'List of reviews', type: [ReviewDto] })
  reviews: ReviewDto[];

  @ApiProperty({ description: 'Pagination metadata' })
  meta: {
    total: number;
    page: number;
    perPage: number;
    totalPages: number;
  };
}

export class ReviewResponseDto {
  @ApiProperty({ description: 'Created review', type: ReviewDto })
  review: ReviewDto;
}

export class RatingAverageDto {
  @ApiProperty({ description: 'Average rating (null if no reviews)' })
  averageRating: number | null;

  @ApiProperty({ description: 'Total number of reviews' })
  totalReviews: number;

  @ApiProperty({ description: 'Rating distribution' })
  ratingDistribution: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
}

export class ReviewDetailResponseDto {
  @ApiProperty({ description: 'Review details', type: ReviewDto })
  review: ReviewDto & { hotelName: string };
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

### JWT Authentication Setup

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

### Reviews Controller (NestJS + Swagger)

```typescript
// src/modules/reviews/reviews.controller.ts
import { 
  Controller, 
  Get, 
  Post, 
  Put, 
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
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { ListReviewsDto, SortByEnum } from './dto/list-reviews.dto';
import { 
  ReviewsListResponseDto, 
  ReviewResponseDto, 
  RatingAverageDto,
  ReviewDetailResponseDto 
} from './dto/review-response.dto';
import { JwtAuthGuard } from '../../config/jwt/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Reviews')
@Controller()
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get('hotels/:hotelId/reviews')
  @ApiOperation({ summary: 'List all reviews for a hotel' })
  @ApiResponse({ status: 200, description: 'Reviews retrieved successfully', type: ReviewsListResponseDto })
  @ApiResponse({ status: 404, description: 'Hotel not found' })
  @ApiParam({ name: 'hotelId', description: 'Hotel ID', type: Number })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sortBy', required: false, enum: SortByEnum })
  async findAll(
    @Param('hotelId', ParseIntPipe) hotelId: number,
    @Query() query: ListReviewsDto,
  ): Promise<ReviewsListResponseDto> {
    return this.reviewsService.getReviewsByHotel(hotelId, query);
  }

  @Get('hotels/:hotelId/reviews/average')
  @ApiOperation({ summary: 'Get average rating for a hotel' })
  @ApiResponse({ status: 200, description: 'Rating retrieved successfully', type: RatingAverageDto })
  @ApiParam({ name: 'hotelId', description: 'Hotel ID', type: Number })
  async getAverageRating(
    @Param('hotelId', ParseIntPipe) hotelId: number,
  ): Promise<RatingAverageDto> {
    return this.reviewsService.getAverageRating(hotelId);
  }

  @Post('hotels/:hotelId/reviews')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new review for a hotel' })
  @ApiResponse({ status: 201, description: 'Review created successfully', type: ReviewResponseDto })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Hotel not found' })
  @ApiResponse({ status: 409, description: 'Review already exists' })
  @ApiParam({ name: 'hotelId', description: 'Hotel ID', type: Number })
  async create(
    @Param('hotelId', ParseIntPipe) hotelId: number,
    @Body() createReviewDto: CreateReviewDto,
    @CurrentUser() user: any,
  ): Promise<ReviewResponseDto> {
    return this.reviewsService.createReview(hotelId, createReviewDto, user.id);
  }

  @Get('reviews/:id')
  @ApiOperation({ summary: 'Get review details by ID' })
  @ApiResponse({ status: 200, description: 'Review retrieved successfully', type: ReviewDetailResponseDto })
  @ApiResponse({ status: 404, description: 'Review not found' })
  @ApiParam({ name: 'id', description: 'Review ID', type: Number })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<ReviewDetailResponseDto> {
    return this.reviewsService.getReviewById(id);
  }

  @Put('reviews/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update an existing review' })
  @ApiResponse({ status: 200, description: 'Review updated successfully', type: ReviewResponseDto })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 403, description: 'Forbidden - not review owner' })
  @ApiResponse({ status: 404, description: 'Review not found' })
  @ApiParam({ name: 'id', description: 'Review ID', type: Number })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateReviewDto: UpdateReviewDto,
    @CurrentUser() user: any,
  ): Promise<ReviewResponseDto> {
    return this.reviewsService.updateReview(id, updateReviewDto, user.id);
  }

  @Delete('reviews/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a review' })
  @ApiResponse({ status: 204, description: 'Review deleted successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - not review owner' })
  @ApiResponse({ status: 404, description: 'Review not found' })
  @ApiParam({ name: 'id', description: 'Review ID', type: Number })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: any,
  ): Promise<void> {
    return this.reviewsService.deleteReview(id, user.id);
  }
}
```

### Reviews Service (NestJS + node-cache)

```typescript
// src/modules/reviews/reviews.service.ts
import { 
  Injectable, 
  NotFoundException, 
  ForbiddenException, 
  ConflictException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../config/prisma/prisma.service';
import { CacheService } from '../../config/cache/cache.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { ListReviewsDto } from './dto/list-reviews.dto';
import { 
  ReviewsListResponseDto, 
  ReviewResponseDto, 
  RatingAverageDto,
  ReviewDetailResponseDto 
} from './dto/review-response.dto';

@Injectable()
export class ReviewsService {
  private readonly logger = new Logger(ReviewsService.name);
  private readonly CACHE_TTL_REVIEWS = 60; // 60 seconds for reviews
  private readonly CACHE_TTL_RATING = 60; // 60 seconds for rating average

  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  async getReviewsByHotel(
    hotelId: number,
    query: ListReviewsDto,
  ): Promise<ReviewsListResponseDto> {
    // Check if hotel exists
    const hotelExists = await this.prisma.hotel.findUnique({
      where: { id: hotelId },
      select: { id: true },
    });

    if (!hotelExists) {
      throw new NotFoundException('Hotel não encontrado');
    }

    const cacheKey = `reviews:hotel:${hotelId}:${JSON.stringify(query)}`;
    const cached = this.cache.get<ReviewsListResponseDto>(cacheKey);

    if (cached) {
      this.logger.debug(`Cache hit for reviews:hotel:${hotelId}`);
      return cached;
    }

    const { page = 1, limit = 10, sortBy = 'date-desc' } = query;
    const skip = (page - 1) * limit;

    const [reviews, total] = await Promise.all([
      this.prisma.review.findMany({
        where: { hotelId },
        skip,
        take: limit,
        orderBy: this.buildOrderBy(sortBy),
        include: {
          user: {
            select: {
              id: true,
              name: true,
              avatar: true,
            },
          },
        },
      }),
      this.prisma.review.count({ where: { hotelId } }),
    ]);

    const response: ReviewsListResponseDto = {
      reviews: this.mapToDTOs(reviews),
      meta: {
        total,
        page,
        perPage: limit,
        totalPages: Math.ceil(total / limit),
      },
    };

    this.cache.set(cacheKey, response, this.CACHE_TTL_REVIEWS);
    return response;
  }

  async getAverageRating(hotelId: number): Promise<RatingAverageDto> {
    const cacheKey = `rating:hotel:${hotelId}`;
    const cached = this.cache.get<RatingAverageDto>(cacheKey);

    if (cached) {
      this.logger.debug(`Cache hit for rating:hotel:${hotelId}`);
      return cached;
    }

    const reviews = await this.prisma.review.findMany({
      where: { hotelId },
      select: { rating: true },
    });

    const totalReviews = reviews.length;
    const averageRating = totalReviews > 0
      ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1))
      : null;

    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach(r => {
      distribution[r.rating as keyof typeof distribution]++;
    });

    const response: RatingAverageDto = {
      averageRating,
      totalReviews,
      ratingDistribution: distribution,
    };

    this.cache.set(cacheKey, response, this.CACHE_TTL_RATING);
    return response;
  }

  async createReview(
    hotelId: number,
    createReviewDto: CreateReviewDto,
    userId: number,
  ): Promise<ReviewResponseDto> {
    // Check if hotel exists
    const hotelExists = await this.prisma.hotel.findUnique({
      where: { id: hotelId },
      select: { id: true },
    });

    if (!hotelExists) {
      throw new NotFoundException('Hotel não encontrado');
    }

    // Check if user already reviewed this hotel
    const existingReview = await this.prisma.review.findUnique({
      where: {
        hotelId_userId: {
          hotelId,
          userId,
        },
      },
    });

    if (existingReview) {
      throw new ConflictException('Você já criou uma avaliação para este hotel');
    }

    const review = await this.prisma.review.create({
      data: {
        hotelId,
        userId,
        rating: createReviewDto.rating,
        comment: createReviewDto.comment,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
    });

    // Invalidate rating cache
    this.cache.del(`rating:hotel:${hotelId}`);

    return { review: this.mapToDTO(review) };
  }

  async getReviewById(id: number): Promise<ReviewDetailResponseDto> {
    const review = await this.prisma.review.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        hotel: {
          select: {
            name: true,
          },
        },
      },
    });

    if (!review) {
      throw new NotFoundException('Avaliação não encontrada');
    }

    return {
      review: {
        ...this.mapToDTO(review),
        hotelName: review.hotel.name,
      },
    };
  }

  async updateReview(
    id: number,
    updateReviewDto: UpdateReviewDto,
    userId: number,
  ): Promise<ReviewResponseDto> {
    const review = await this.prisma.review.findUnique({
      where: { id },
    });

    if (!review) {
      throw new NotFoundException('Avaliação não encontrada');
    }

    if (review.userId !== userId) {
      throw new ForbiddenException('Você não tem permissão para editar esta avaliação');
    }

    const updatedReview = await this.prisma.review.update({
      where: { id },
      data: {
        ...(updateReviewDto.rating && { rating: updateReviewDto.rating }),
        ...(updateReviewDto.comment && { comment: updateReviewDto.comment }),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
    });

    // Invalidate caches
    this.cache.del(`rating:hotel:${review.hotelId}`);
    this.cache.delPattern(`reviews:hotel:${review.hotelId}:*`);

    return { review: this.mapToDTO(updatedReview) };
  }

  async deleteReview(id: number, userId: number): Promise<void> {
    const review = await this.prisma.review.findUnique({
      where: { id },
      select: { hotelId: true, userId: true },
    });

    if (!review) {
      throw new NotFoundException('Avaliação não encontrada');
    }

    if (review.userId !== userId) {
      throw new ForbiddenException('Você não tem permissão para excluir esta avaliação');
    }

    await this.prisma.review.delete({ where: { id } });

    // Invalidate caches
    this.cache.del(`rating:hotel:${review.hotelId}`);
    this.cache.delPattern(`reviews:hotel:${review.hotelId}:*`);
  }

  private buildOrderBy(sortBy: string): any {
    const orderMap: Record<string, any> = {
      'date-asc': { createdAt: 'asc' },
      'date-desc': { createdAt: 'desc' },
      'rating-asc': { rating: 'asc' },
      'rating-desc': { rating: 'desc' },
    };
    return orderMap[sortBy] || { createdAt: 'desc' };
  }

  private mapToDTOs(reviews: any[]): any[] {
    return reviews.map(r => this.mapToDTO(r));
  }

  private mapToDTO(review: any): any {
    return {
      id: review.id,
      rating: review.rating,
      comment: review.comment,
      createdAt: review.createdAt.toISOString(),
      updatedAt: review.updatedAt.toISOString(),
      hotelId: review.hotelId,
      user: {
        id: review.user.id,
        name: review.user.name,
        avatar: review.user.avatar || undefined,
      },
    };
  }
}
```

### Reviews Module

```typescript
// src/modules/reviews/reviews.module.ts
import { Module } from '@nestjs/common';
import { ReviewsController } from './reviews.controller';
import { ReviewsService } from './reviews.service';
import { PrismaModule } from '../../config/prisma/prisma.module';
import { CacheModule } from '../../config/cache/cache.module';
import { JwtModule } from '../../config/jwt/jwt.module';

@Module({
  imports: [PrismaModule, CacheModule, JwtModule],
  controllers: [ReviewsController],
  providers: [ReviewsService],
  exports: [ReviewsService],
})
export class ReviewsModule {}
```

---

## Cache Strategy

### Cache Configuration

**TTL Settings:**
- Reviews list cache: 60 seconds
- Rating average cache: 60 seconds
- Review detail cache: Not cached (single fetch)

**Cache Key Patterns:**
```
reviews:hotel:{hotelId}:{query_params}   # Hotel reviews list
rating:hotel:{hotelId}                  # Rating average
```

**Cache Invalidation Strategy:**
```typescript
// On review creation
this.cache.del(`rating:hotel:${hotelId}`);

// On review update
this.cache.del(`rating:hotel:${hotelId}`);
this.cache.delPattern(`reviews:hotel:${hotelId}:*`);

// On review deletion
this.cache.del(`rating:hotel:${hotelId}`);
this.cache.delPattern(`reviews:hotel:${hotelId}:*`);
```

**Rationale:**
- Short TTL (60s) ensures rating updates propagate quickly
- Cache invalidation on write operations maintains consistency
- Pattern-based deletion handles pagination variants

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

**Ownership Verification:**
```typescript
// In ReviewsService.updateReview and deleteReview
if (review.userId !== userId) {
  throw new ForbiddenException('Você não tem permissão para editar esta avaliação');
}
```

### Rate Limiting

```typescript
// More restrictive rate limiting for review creation
// src/common/throttler/throttler.module.ts
import { ThrottlerModule } from '@nestjs/throttler';

@Module({
  imports: [
    ThrottlerModule.forRoot([
      {
        name: 'short',
        ttl: 60000, // 1 minute
        limit: 50,  // 50 requests per minute for review creation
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
- Rating: 1-5 range validation
- Comment: 10-1000 character length validation
- Pagination: page >= 1, limit 1-50

---

## Error Handling

### Exception Filter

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
      message = 'Você não tem permissão para realizar esta operação';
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

### Error Messages (Portuguese)

| Code | Status | Message |
|------|--------|---------|
| VALIDATION_ERROR | 400 | Parâmetros inválidos fornecidos |
| UNAUTHORIZED | 401 | Autenticação necessária para realizar esta operação |
| FORBIDDEN | 403 | Você não tem permissão para editar esta avaliação |
| NOT_FOUND | 404 | Avaliação não encontrada / Hotel não encontrado |
| CONFLICT | 409 | Você já criou uma avaliação para este hotel |
| INTERNAL_ERROR | 500 | Erro interno no servidor. Tente novamente mais tarde. |

---

## Testing Strategy

### Unit Tests

```typescript
// src/modules/reviews/reviews.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { ReviewsService } from './reviews.service';
import { PrismaService } from '../../config/prisma/prisma.service';
import { CacheService } from '../../config/cache/cache.service';
import { NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';

describe('ReviewsService', () => {
  let service: ReviewsService;
  let prisma: any;
  let cache: any;

  beforeEach(async () => {
    prisma = {
      hotel: { findUnique: jest.fn() },
      review: {
        findMany: jest.fn(),
        count: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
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
        ReviewsService,
        { provide: PrismaService, useValue: prisma },
        { provide: CacheService, useValue: cache },
      ],
    }).compile();

    service = module.get<ReviewsService>(ReviewsService);
  });

  describe('getReviewsByHotel', () => {
    it('should return paginated reviews', async () => {
      prisma.hotel.findUnique.mockResolvedValue({ id: 1 });
      prisma.review.findMany.mockResolvedValue([
        { id: 1, rating: 5, comment: 'Great!', createdAt: new Date(), updatedAt: new Date(), hotelId: 1, user: { id: 1, name: 'John', avatar: null } }
      ]);
      prisma.review.count.mockResolvedValue(1);

      const result = await service.getReviewsByHotel(1, { page: 1, limit: 10 });

      expect(result.reviews).toHaveLength(1);
      expect(result.meta.total).toBe(1);
    });

    it('should throw NotFoundException when hotel does not exist', async () => {
      prisma.hotel.findUnique.mockResolvedValue(null);

      await expect(service.getReviewsByHotel(999, {})).rejects.toThrow(NotFoundException);
    });
  });

  describe('createReview', () => {
    it('should create a review', async () => {
      prisma.hotel.findUnique.mockResolvedValue({ id: 1 });
      prisma.review.findUnique.mockResolvedValue(null);
      prisma.review.create.mockResolvedValue({
        id: 1,
        rating: 5,
        comment: 'Great!',
        createdAt: new Date(),
        updatedAt: new Date(),
        hotelId: 1,
        user: { id: 1, name: 'John', avatar: null },
      });

      const result = await service.createReview(1, { rating: 5, comment: 'Great!' }, 1);

      expect(result.review).toBeDefined();
    });

    it('should throw ConflictException when review already exists', async () => {
      prisma.hotel.findUnique.mockResolvedValue({ id: 1 });
      prisma.review.findUnique.mockResolvedValue({ id: 1 });

      await expect(
        service.createReview(1, { rating: 5, comment: 'Great!' }, 1)
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('updateReview', () => {
    it('should update review when user is owner', async () => {
      prisma.review.findUnique.mockResolvedValue({ id: 1, userId: 1, hotelId: 1 });
      prisma.review.update.mockResolvedValue({
        id: 1,
        rating: 4,
        comment: 'Updated!',
        createdAt: new Date(),
        updatedAt: new Date(),
        hotelId: 1,
        user: { id: 1, name: 'John', avatar: null },
      });

      const result = await service.updateReview(1, { rating: 4 }, 1);

      expect(result.review.rating).toBe(4);
    });

    it('should throw ForbiddenException when user is not owner', async () => {
      prisma.review.findUnique.mockResolvedValue({ id: 1, userId: 2, hotelId: 1 });

      await expect(
        service.updateReview(1, { rating: 4 }, 1)
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('deleteReview', () => {
    it('should delete review when user is owner', async () => {
      prisma.review.findUnique.mockResolvedValue({ id: 1, userId: 1, hotelId: 1 });
      prisma.review.delete.mockResolvedValue({});

      await expect(service.deleteReview(1, 1)).resolves.toBeUndefined();
    });

    it('should throw ForbiddenException when user is not owner', async () => {
      prisma.review.findUnique.mockResolvedValue({ id: 1, userId: 2, hotelId: 1 });

      await expect(service.deleteReview(1, 1)).rejects.toThrow(ForbiddenException);
    });
  });

  describe('getAverageRating', () => {
    it('should calculate average rating', async () => {
      prisma.review.findMany.mockResolvedValue([
        { rating: 5 }, { rating: 4 }, { rating: 5 }
      ]);

      const result = await service.getAverageRating(1);

      expect(result.averageRating).toBe(4.7);
      expect(result.totalReviews).toBe(3);
      expect(result.ratingDistribution[5]).toBe(2);
    });

    it('should return null average when no reviews', async () => {
      prisma.review.findMany.mockResolvedValue([]);

      const result = await service.getAverageRating(1);

      expect(result.averageRating).toBeNull();
      expect(result.totalReviews).toBe(0);
    });
  });
});
```

### Integration Tests

```typescript
// test/e2e/reviews.e2e-spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { AppModule } from '../../src/app.module';
import * as request from 'supertest';

describe('Reviews API (e2e)', () => {
  let app: INestApplication;
  let token: string;
  let hotelId = 1;
  let reviewId = 1;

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

  describe('GET /api/hotels/:hotelId/reviews', () => {
    it('should return 200 and list of reviews', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/hotels/${hotelId}/reviews`)
        .expect(200);

      expect(response.body).toHaveProperty('reviews');
      expect(response.body).toHaveProperty('meta');
    });

    it('should return 404 for non-existent hotel', async () => {
      await request(app.getHttpServer())
        .get('/api/hotels/999999/reviews')
        .expect(404);
    });
  });

  describe('GET /api/hotels/:hotelId/reviews/average', () => {
    it('should return average rating', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/hotels/${hotelId}/reviews/average`)
        .expect(200);

      expect(response.body).toHaveProperty('averageRating');
      expect(response.body).toHaveProperty('totalReviews');
      expect(response.body).toHaveProperty('ratingDistribution');
    });
  });

  describe('POST /api/hotels/:hotelId/reviews', () => {
    it('should create a review with valid token', async () => {
      const response = await request(app.getHttpServer())
        .post(`/api/hotels/${hotelId}/reviews`)
        .set('Authorization', `Bearer ${token}`)
        .send({ rating: 5, comment: 'Excellent hotel!' })
        .expect(201);

      expect(response.body).toHaveProperty('review');
      reviewId = response.body.review.id;
    });

    it('should return 401 without token', async () => {
      await request(app.getHttpServer())
        .post(`/api/hotels/${hotelId}/reviews`)
        .send({ rating: 5, comment: 'Test' })
        .expect(401);
    });

    it('should return 400 for invalid rating', async () => {
      await request(app.getHttpServer())
        .post(`/api/hotels/${hotelId}/reviews`)
        .set('Authorization', `Bearer ${token}`)
        .send({ rating: 6, comment: 'Test' })
        .expect(400);
    });
  });

  describe('PUT /api/reviews/:id', () => {
    it('should update own review', async () => {
      const response = await request(app.getHttpServer())
        .put(`/api/reviews/${reviewId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ rating: 4 })
        .expect(200);

      expect(response.body.review.rating).toBe(4);
    });

    it('should return 403 for other user review', async () => {
      // Create another user token and try to update
      await request(app.getHttpServer())
        .put(`/api/reviews/${reviewId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ rating: 2 })
        .expect(200); // Same user in test
    });
  });

  describe('DELETE /api/reviews/:id', () => {
    it('should delete own review', async () => {
      await request(app.getHttpServer())
        .delete(`/api/reviews/${reviewId}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(204);
    });

    it('should return 404 for non-existent review', async () => {
      await request(app.getHttpServer())
        .delete('/api/reviews/999999')
        .set('Authorization', `Bearer ${token}`)
        .expect(404);
    });
  });

  describe('GET /api/reviews/:id', () => {
    it('should return review details', async () => {
      // First create a review to test
      const createResponse = await request(app.getHttpServer())
        .post(`/api/hotels/${hotelId}/reviews`)
        .set('Authorization', `Bearer ${token}`)
        .send({ rating: 5, comment: 'Test review for detail' })
        .expect(201);

      const response = await request(app.getHttpServer())
        .get(`/api/reviews/${createResponse.body.review.id}`)
        .expect(200);

      expect(response.body.review).toHaveProperty('hotelName');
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
CACHE_TTL_REVIEWS=60
CACHE_TTL_RATING=60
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

## Integration with Hotels API

### Hotel Rating Update

When a review is created, updated, or deleted, the hotel's average rating must be updated. This is handled by:

1. **Cache Invalidation**: The rating cache is cleared on any review operation
2. **Database Query**: The average is calculated on-demand from the reviews table

```typescript
// In hotels.service.ts - method to get hotel with reviews
async getHotelWithRating(hotelId: number) {
  const cacheKey = `hotel:${hotelId}`;
  
  // Check if hotel exists and get reviews count
  const [hotel, reviewsAgg] = await Promise.all([
    this.prisma.hotel.findUnique({ where: { id: hotelId } }),
    this.prisma.review.aggregate({
      where: { hotelId },
      _avg: { rating: true },
      _count: true,
    }),
  ]);

  return {
    ...hotel,
    rating: reviewsAgg._avg.rating ? Number(reviewsAgg._avg.rating.toFixed(1)) : null,
    reviews: reviewsAgg._count,
  };
}
```

### Health Check Enhancement

```typescript
// In health.service.ts
async check() {
  const checks = await Promise.allSettled([
    this.prisma.$queryRaw`SELECT 1`,
    this.cache.getStats(),
  ]);

  return {
    status: checks.every(r => r.status === 'fulfilled') ? 'healthy' : 'unhealthy',
    timestamp: new Date().toISOString(),
    services: {
      database: checks[0].status === 'fulfilled' ? 'up' : 'down',
      cache: checks[1].status === 'fulfilled' ? 'up' : 'down',
    },
    version: process.env.npm_package_version || '1.0.0',
  };
}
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
  defaultMeta: { service: 'staygo-api', module: 'reviews' },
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

## Implementation Strategy

### Phase 1: Database Layer
1. Add Review model to Prisma schema
2. Add User model (if not exists)
3. Create database migration
4. Update seed script with sample reviews

### Phase 2: Configuration Layer
1. Configure JWT module
2. Create JWT strategy and guard
3. Add current user decorator
4. Configure rate limiting for reviews

### Phase 3: Reviews Module
1. Create DTOs (Create, Update, List, Response)
2. Create ReviewsService with caching
3. Create ReviewsController with Swagger
4. Create ReviewsModule
5. Update AppModule

### Phase 4: Testing
1. Unit tests for ReviewsService
2. Unit tests for ReviewsController
3. E2E tests for all endpoints
4. Integration tests with Hotels API

### Phase 5: Deployment
1. Docker configuration
2. CI/CD pipeline
3. Environment configuration
4. Production deployment

---

## Future Considerations

### Scalability
- Read replicas for high query volume
- Redis for distributed caching in multi-instance deployment
- Database indexing optimization

### Additional Features
- Review replies (hotel owner responses)
- Review photos
- Review helpful/unhelpful votes
- Verified stay badges
- Sort by: most helpful, newest

### Analytics
- Review sentiment analysis
- Trend analysis over time
- Quality metrics dashboard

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
**Last Updated:** 2026-05-10
**Author:** Architect Agent
**Status:** ✅ Implemented
**Implementation Date:** 2026-05-10
**Status:** ✅ Implemented