# Task Breakdown: Hotels API Backend

## Overview
- Total tasks: 47
- Estimated effort: ~80 hours
- Critical path: SETUP-001 to DEPLOY-001
- Implementation timeline: 5 weeks
- **Status:** ✅ Completed
- **Completion Date:** 2026-05-10

> **Nota:** Todas as tasks foram implementadas. O backend da Hotels API está operacional em `backend/`.

---

## Phase 1: Project Foundation (Week 1)

### SETUP-001: Initialize NestJS Project
**File**: `staygo-api/package.json` (root of new project)
**Complexity**: Low
**Effort**: 30min
**Dependencies**: None
**Description**: Create new NestJS project with CLI and configure TypeScript
**Acceptance Criteria**:
- [ ] NestJS project created via CLI: `nest new staygo-api`
- [ ] TypeScript configured with strict mode
- [ ] `tsconfig.json` and `tsconfig.build.json` present
- [ ] Project structure follows NestJS conventions
- [ ] `nest-cli.json` configured

### SETUP-002: Install Core Dependencies
**File**: `staygo-api/package.json`
**Complexity**: Low
**Effort**: 45min
**Dependencies**: SETUP-001
**Description**: Install required packages for NestJS, Prisma, validation, Swagger, and cache
**Acceptance Criteria**:
- [ ] @nestjs/core, @nestjs/common, @nestjs/platform-express installed
- [ ] @nestjs/swagger installed for API documentation
- [ ] @nestjs/config for environment configuration
- [ ] @nestjs/throttler for rate limiting
- [ ] class-validator, class-transformer installed
- [ ] prisma installed as dev dependency
- [ ] node-cache installed
- [ ] devDependencies: @types/node, typescript, ts-node

### SETUP-003: Configure Environment Variables
**File**: `staygo-api/.env.example`, `staygo-api/.env`
**Complexity**: Low
**Effort**: 30min
**Dependencies**: SETUP-002
**Description**: Create environment configuration with all required variables
**Acceptance Criteria**:
- [ ] `.env.example` file with all variables documented
- [ ] `.env` file with local development values
- [ ] Variables: NODE_ENV, PORT, DATABASE_URL, ALLOWED_ORIGINS, LOG_LEVEL, API_VERSION, CACHE_TTL
- [ ] `.gitignore` updated to exclude `.env`

### SETUP-004: Configure Path Aliases
**File**: `staygo-api/tsconfig.json`, `staygo-api/tsconfig.build.json`
**Complexity**: Low
**Effort**: 15min
**Dependencies**: SETUP-001
**Description**: Configure TypeScript path aliases for clean imports
**Acceptance Criteria**:
- [ ] `@config/*` maps to `src/config/*`
- [ ] `@modules/*` maps to `src/modules/*`
- [ ] `@common/*` maps to `src/common/*`
- [ ] `@utils/*` maps to `src/utils/*`

### SETUP-005: Configure Jest for Testing
**File**: `staygo-api/jest.config.js`
**Complexity**: Low
**Effort**: 30min
**Dependencies**: SETUP-001
**Description**: Configure Jest for unit and E2E testing
**Acceptance Criteria**:
- [ ] Jest configuration for unit tests (*.spec.ts)
- [ ] E2E test configuration (*.e2e-spec.ts)
- [ ] Test environment configured to Node
- [ ] Coverage reporting enabled
- [ ] @nestjs/testing installed

---

## Phase 2: Database Layer (Week 1-2)

### DB-001: Initialize Prisma
**File**: `staygo-api/prisma/schema.prisma`
**Complexity**: Low
**Effort**: 30min
**Dependencies**: SETUP-003
**Description**: Initialize Prisma with PostgreSQL provider
**Acceptance Criteria**:
- [ ] `prisma init` command executed
- [ ] Schema file created with PostgreSQL datasource
- [ ] DATABASE_URL environment variable configured
- [ ] Prisma Client generated

### DB-002: Define Prisma Schema - Category Model
**File**: `staygo-api/prisma/schema.prisma`
**Complexity**: Low
**Effort**: 30min
**Dependencies**: DB-001
**Description**: Define Category enum and model with Hotel relationship
**Acceptance Criteria**:
- [ ] Category enum: HOTEL, PENSAO, LUXURY, RESORT, INN, BUDGET, BOUTIQUE, BUSINESS
- [ ] Category model with id, name (unique), timestamps
- [ ] One-to-many relationship to Hotel defined
- [ ] Table mapped to "categories"

### DB-003: Define Prisma Schema - Core Hotel Model
**File**: `staygo-api/prisma/schema.prisma`
**Complexity**: Medium
**Effort**: 1h
**Dependencies**: DB-002
**Description**: Define Hotel model with all core fields and indexes
**Acceptance Criteria**:
- [ ] Hotel model with all fields: id, name, location, rating, reviews, basePrice, distance, imageUrl, description
- [ ] Foreign key to Category
- [ ] Decimal types for rating (2,1) and basePrice (10,2)
- [ ] Timestamps with @default and @updatedAt
- [ ] Indexes on location, basePrice, rating, categoryId
- [ ] Table mapped to "hotels"

### DB-004: Define Prisma Schema - Pensão-Specific Fields
**File**: `staygo-api/prisma/schema.prisma`
**Complexity**: Low
**Effort**: 30min
**Dependencies**: DB-003
**Description**: Add Pensão-specific fields to Hotel model
**Acceptance Criteria**:
- [ ] roomTheme (String?, nullable)
- [ ] availability (String?, nullable)
- [ ] pensaoAmenities (Json?, nullable - Array<string>)

### DB-005: Define Prisma Schema - Room Model
**File**: `staygo-api/prisma/schema.prisma`
**Complexity**: Low
**Effort**: 30min
**Dependencies**: DB-003
**Description**: Define Room model with Hotel relationship
**Acceptance Criteria**:
- [ ] Room model with id, hotelId (FK), type, price (Decimal), capacity
- [ ] Many-to-one relationship to Hotel with cascade delete
- [ ] Index on hotelId
- [ ] Table mapped to "rooms"

### DB-006: Define Prisma Schema - Amenity Model
**File**: `staygo-api/prisma/schema.prisma`
**Complexity**: Low
**Effort**: 30min
**Dependencies**: DB-001
**Description**: Define Amenity model for hotel amenities
**Acceptance Criteria**:
- [ ] Amenity model with id, name (unique), icon, description
- [ ] createdAt timestamp
- [ ] One-to-many relationship to HotelAmenity
- [ ] Table mapped to "amenities"

### DB-007: Define Prisma Schema - HotelAmenity Junction
**File**: `staygo-api/prisma/schema.prisma`
**Complexity**: Low
**Effort**: 30min
**Dependencies**: DB-003, DB-006
**Description**: Define many-to-many junction table
**Acceptance Criteria**:
- [ ] HotelAmenity model with hotelId and amenityId
- [ ] Composite primary key on (hotelId, amenityId)
- [ ] Relationships to Hotel and Amenity with cascade delete
- [ ] Table mapped to "hotel_amenities"

### DB-008: Define Prisma Schema - Pensão Hourly Prices
**File**: `staygo-api/prisma/schema.prisma`
**Complexity**: Low
**Effort**: 30min
**Dependencies**: DB-003
**Description**: Define PensaoHourlyPrice model
**Acceptance Criteria**:
- [ ] PensaoHourlyPrice model with id, hotelId, duration (2,4,6,8,12), price
- [ ] Unique constraint on (hotelId, duration)
- [ ] Relationship to Hotel with cascade delete
- [ ] Index on hotelId
- [ ] Table mapped to "pensao_hourly_prices"

### DB-009: Define Prisma Schema - Pensão Privacy Features
**File**: `staygo-api/prisma/schema.prisma`
**Complexity**: Low
**Effort**: 30min
**Dependencies**: DB-003
**Description**: Define PensaoPrivacyFeature model
**Acceptance Criteria**:
- [ ] PensaoPrivacyFeature model with id, hotelId, feature (discrete-entrance, auto-checkin, private-garage)
- [ ] Unique constraint on (hotelId, feature)
- [ ] Relationship to Hotel with cascade delete
- [ ] Index on hotelId
- [ ] Table mapped to "pensao_privacy_features"

### DB-010: Create Database Migrations
**File**: `staygo-api/prisma/migrations/` (auto-generated)
**Complexity**: Medium
**Effort**: 1h
**Dependencies**: DB-001 to DB-009
**Description**: Generate and apply Prisma migrations
**Acceptance Criteria**:
- [ ] `prisma migrate dev --name init` executed
- [ ] All tables created in PostgreSQL
- [ ] All indexes and constraints applied
- [ ] Prisma Client regenerated
- [ ] Migration files committed to repository

### DB-011: Create Seed Script
**File**: `staygo-api/prisma/seed.ts`
**Complexity**: High
**Effort**: 3h
**Dependencies**: DB-010
**Description**: Create seed data with categories, amenities, and sample hotels
**Acceptance Criteria**:
- [ ] Seed file created with TypeScript
- [ ] All 8 categories seeded
- [ ] At least 10 amenities seeded with icons
- [ ] 20+ sample hotels with diverse data
- [ ] Hotels include regular and Pensão types
- [ ] Rooms, amenities, hourly prices, privacy features seeded
- [ ] `package.json` includes "prisma": { "seed": "ts-node prisma/seed.ts" }
- [ ] `prisma db seed` executes successfully

### DB-012: Create Prisma Module and Service
**File**: `staygo-api/src/config/prisma/prisma.service.ts`, `staygo-api/src/config/prisma/prisma.module.ts`
**Complexity**: Low
**Effort**: 45min
**Dependencies**: DB-010
**Description**: Create NestJS Prisma module with lifecycle hooks
**Acceptance Criteria**:
- [ ] PrismaService extends PrismaClient
- [ ] OnModuleInit connects to database
- [ ] OnModuleDestroy disconnects gracefully
- [ ] PrismaModule is global module
- [ ] Logging configured for development

---

## Phase 3: Configuration Layer (Week 2)

### CONFIG-001: Create Cache Service (node-cache)
**File**: `staygo-api/src/config/cache/cache.service.ts`, `staygo-api/src/config/cache/cache.module.ts`
**Complexity**: Medium
**Effort**: 1h
**Dependencies**: SETUP-002
**Description**: Implement local in-memory cache service
**Acceptance Criteria**:
- [ ] CacheService implements OnModuleInit
- [ ] NodeCache instance with 300s default TTL
- [ ] Methods: get<T>(), set<T>(), del(), delPattern(), flushAll(), getStats()
- [ ] Logging on initialization
- [ ] CacheModule exported for use across app

### CONFIG-002: Configure Validation Pipe
**File**: `staygo-api/src/config/validation/validation.config.ts`
**Complexity**: Low
**Effort**: 30min
**Dependencies**: SETUP-002
**Description**: Configure global validation pipe with class-validator
**Acceptance Criteria**:
- [ ] ValidationPipe configured globally in main.ts
- [ ] transform: true enabled
- [ ] whitelist: true enabled
- [ ] forbidNonWhitelisted: true enabled
- [ ] class-transformer configured

### CONFIG-003: Configure Swagger/OpenAPI
**File**: `staygo-api/src/config/swagger/swagger.config.ts`
**Complexity**: Low
**Effort**: 30min
**Dependencies**: SETUP-002
**Description**: Configure Swagger documentation builder
**Acceptance Criteria**:
- [ ] DocumentBuilder configured with title, description, version
- [ ] Tags: 'hotels', 'health'
- [ ] SwaggerModule setup at '/api/docs'
- [ ] Swagger JSON export at '/api/docs-json'

### CONFIG-004: Configure CORS
**File**: `staygo-api/src/main.ts`
**Complexity**: Low
**Effort**: 15min
**Dependencies**: SETUP-003
**Description**: Configure CORS middleware
**Acceptance Criteria**:
- [ ] CORS enabled in main.ts
- [ ] Origins from ALLOWED_ORIGINS environment variable
- [ ] Methods: GET, OPTIONS
- [ ] Allowed headers: Content-Type, Authorization

### CONFIG-005: Configure Rate Limiting
**File**: `staygo-api/src/common/throttler/throttler.module.ts`
**Complexity**: Low
**Effort**: 30min
**Dependencies**: SETUP-002
**Description**: Configure ThrottlerModule for rate limiting
**Acceptance Criteria**:
- [ ] ThrottlerModule.forRoot configured
- [ ] Default: 100 requests per minute
- [ ] TTL: 60 seconds
- [ ] SkipIf: when NODE_ENV is test

### CONFIG-006: Create Exception Filter
**File**: `staygo-api/src/common/filters/http-exception.filter.ts`
**Complexity**: Medium
**Effort**: 1h
**Dependencies**: None
**Description**: Create global exception filter with consistent error format
**Acceptance Criteria**:
- [ ] ExceptionFilter implemented
- [ ] Error response format: { error: { code, message, details } }
- [ ] Handles NotFoundException, BadRequestException, InternalServerErrorException
- [ ] Includes request ID in response
- [ ] Filter registered globally in main.ts

---

## Phase 4: Health Module (Week 2)

### HEALTH-001: Create Health Module
**File**: `staygo-api/src/modules/health/health.module.ts`, `staygo-api/src/modules/health/health.controller.ts`
**Complexity**: Low
**Effort**: 30min
**Dependencies**: DB-012
**Description**: Create health check module and controller
**Acceptance Criteria**:
- [ ] HealthModule created with PrismaService import
- [ ] HealthController with @Controller('health')
- [ ] GET /health endpoint
- [ ] Swagger decorators applied

### HEALTH-002: Implement Health Service
**File**: `staygo-api/src/modules/health/health.service.ts`
**Complexity**: Low
**Effort**: 30min
**Dependencies**: HEALTH-001
**Description**: Implement health check logic
**Acceptance Criteria**:
- [ ] Database health check via Prisma $queryRaw
- [ ] Cache health check (optional)
- [ ] Response format: { status, timestamp, services: { database, cache }, version }
- [ ] Status: 'healthy', 'degraded', 'unhealthy'

### HEALTH-003: Integrate Health Module
**File**: `staygo-api/src/app.module.ts`
**Complexity**: Low
**Effort**: 15min
**Dependencies**: HEALTH-001
**Description**: Import HealthModule into root module
**Acceptance Criteria**:
- [ ] HealthModule imported in AppModule
- [ ] GET /health returns 200 OK
- [ ] Response includes all health checks

---

## Phase 5: Hotels Module - DTOs (Week 2)

### HOTELS-001: Create ListHotelsDto
**File**: `staygo-api/src/modules/hotels/dto/list-hotels.dto.ts`
**Complexity**: Medium
**Effort**: 1h
**Dependencies**: SETUP-002, CONFIG-002
**Description**: Create DTO for listing hotels with all filters
**Acceptance Criteria**:
- [ ] location: IsOptional, IsString
- [ ] minPrice: IsOptional, IsNumber, Min(0)
- [ ] maxPrice: IsOptional, IsNumber, Min(0)
- [ ] minRating: IsOptional, IsNumber, Min(0), Max(5)
- [ ] guests: IsOptional, IsNumber, Min(1)
- [ ] amenities: IsOptional, IsArray, IsString(each: true)
- [ ] categories: IsOptional, IsArray, IsString(each: true)
- [ ] sortBy: IsOptional, IsEnum(SortByEnum)
- [ ] page: IsOptional, IsNumber, Min(1), default 1
- [ ] limit: IsOptional, IsNumber, Min(1), Max(50), default 10
- [ ] Type transforms applied
- [ ] Swagger decorators applied

### HOTELS-002: Create HotelResponseDto
**File**: `staygo-api/src/modules/hotels/dto/hotel-response.dto.ts`
**Complexity**: Medium
**Effort**: 1.5h
**Dependencies**: None
**Description**: Create response DTOs for hotel data
**Acceptance Criteria**:
- [ ] HotelsListResponse interface
- [ ] HotelDTO interface (id, name, location, rating, reviews, price, distance, image, description, amenities, images, rooms, category, pensaoDetails)
- [ ] RoomDTO interface (id, type, price, capacity)
- [ ] PensaoDetailsDTO interface (hourlyPrices, privacyFeatures, roomTheme, pensaoAmenities, availability)
- [ ] MetaResponse interface (total, page, perPage, totalPages)
- [ ] Swagger decorators applied

### HOTELS-003: Create Hotels Module
**File**: `staygo-api/src/modules/hotels/hotels.module.ts`
**Complexity**: Low
**Effort**: 15min
**Dependencies**: DB-012, CONFIG-001
**Description**: Create Hotels module structure
**Acceptance Criteria**:
- [ ] HotelsModule created
- [ ] PrismaModule imported
- [ ] CacheModule imported
- [ ] HotelsService exported

---

## Phase 6: Hotels Module - Service (Week 2-3)

### HOTELS-004: Create Hotels Service - Core Methods
**File**: `staygo-api/src/modules/hotels/hotels.service.ts`
**Complexity**: High
**Effort**: 2.5h
**Dependencies**: HOTELS-003, HOTELS-001, HOTELS-002, DB-012, CONFIG-001
**Description**: Implement HotelsService with core business logic
**Acceptance Criteria**:
- [ ] getHotels(query: ListHotelsDto) method
- [ ] getHotelById(id: number) method
- [ ] Cache integration with get(), set()
- [ ] Cache TTL constant: 300 seconds
- [ ] Logging for cache hits/misses
- [ ] MapToDTO methods for data transformation

### HOTELS-005: Implement buildWhereClause
**File**: `staygo-api/src/modules/hotels/hotels.service.ts`
**Complexity**: High
**Effort**: 2h
**Dependencies**: HOTELS-004
**Description**: Implement dynamic where clause builder for filters
**Acceptance Criteria**:
- [ ] Location search on name and location fields with insensitive mode
- [ ] Price range filter (minPrice, maxPrice)
- [ ] Minimum rating filter
- [ ] Guest capacity filter via rooms
- [ ] Amenities filter via junction table
- [ ] Categories filter with uppercase conversion
- [ ] Handles all combinations of filters

### HOTELS-006: Implement buildOrderBy
**File**: `staygo-api/src/modules/hotels/hotels.service.ts`
**Complexity**: Low
**Effort**: 30min
**Dependencies**: HOTELS-004
**Description**: Implement order by logic
**Acceptance Criteria**:
- [ ] price-asc: basePrice ascending
- [ ] price-desc: basePrice descending
- [ ] rating: rating descending
- [ ] distance: distance ascending
- [ ] Defaults to rating

### HOTELS-007: Implement buildCacheKey
**File**: `staygo-api/src/modules/hotels/hotels.service.ts`
**Complexity**: Low
**Effort**: 30min
**Dependencies**: HOTELS-004
**Description**: Implement cache key generation
**Acceptance Criteria**:
- [ ] Uses URLSearchParams for consistent key format
- [ ] Handles array values correctly
- [ ] Ignores undefined/null values
- [ ] Format: hotels:{query_string}

### HOTELS-008: Implement mapToDTO
**File**: `staygo-api/src/modules/hotels/hotels.service.ts`
**Complexity**: High
**Effort**: 2h
**Dependencies**: HOTELS-004
**Description**: Implement Prisma entity to DTO mapping
**Acceptance Criteria**:
- [ ] Maps all basic fields
- [ ] Converts Decimal to Number
- [ ] Extracts category name (lowercase)
- [ ] Calculates minimum price from rooms
- [ ] Maps amenities array
- [ ] Maps rooms with composite IDs
- [ ] Conditionally includes pensaoDetails for PENSAO category
- [ ] Maps hourly prices
- [ ] Maps privacy features

---

## Phase 7: Hotels Module - Controller (Week 3)

### HOTELS-009: Create Hotels Controller
**File**: `staygo-api/src/modules/hotels/hotels.controller.ts`
**Complexity**: Medium
**Effort**: 1.5h
**Dependencies**: HOTELS-004, HOTELS-001, HOTELS-002
**Description**: Implement Hotels controller with Swagger documentation
**Acceptance Criteria**:
- [ ] @Controller('hotels') with @ApiTags('Hotels')
- [ ] GET / endpoint with @Query() ListHotelsDto
- [ ] GET /:id endpoint with @Param('id') ParseIntPipe
- [ ] @ApiOperation on both endpoints
- [ ] @ApiResponse for 200, 400, 404
- [ ] @ApiQuery for all query parameters
- [ ] Error handling for NotFoundException

---

## Phase 8: Common Layer (Week 3)

### COMMON-001: Create Request ID Interceptor
**File**: `staygo-api/src/common/interceptors/request-id.interceptor.ts`
**Complexity**: Low
**Effort**: 45min
**Dependencies**: None
**Description**: Create interceptor for request tracking
**Acceptance Criteria**:
- [ ] Generates or retrieves request ID from header
- [ ] Adds X-Request-ID to response headers
- [ ] Logs request ID

### COMMON-002: Create Response Time Interceptor
**File**: `staygo-api/src/common/interceptors/response-time.interceptor.ts`
**Complexity**: Low
**Effort**: 30min
**Dependencies**: None
**Description**: Create interceptor for response time measurement
**Acceptance Criteria**:
- [ ] Records request start time
- [ ] Adds X-Response-Time to response headers
- [ ] Logs slow requests (>1s)

### COMMON-003: Create Logging Interceptor
**File**: `staygo-api/src/common/interceptors/logging.interceptor.ts`
**Complexity**: Low
**Effort**: 30min
**Dependencies**: None
**Description**: Create interceptor for request/response logging
**Acceptance Criteria**:
- [ ] Logs incoming request method and URL
- [ ] Logs response status
- [ ] Logs request ID
- [ ] Structured JSON format

### COMMON-004: Apply Interceptors Globally
**File**: `staygo-api/src/main.ts`
**Complexity**: Low
**Effort**: 15min
**Dependencies**: COMMON-001, COMMON-002, COMMON-003
**Description**: Apply all interceptors to the app
**Acceptance Criteria**:
- [ ] Request ID interceptor applied
- [ ] Response time interceptor applied
- [ ] Logging interceptor applied
- [ ] All interceptors work together

---

## Phase 9: Application Bootstrap (Week 3)

### BOOT-001: Configure Main.ts
**File**: `staygo-api/src/main.ts`
**Complexity**: Medium
**Effort**: 1h
**Dependencies**: All previous tasks
**Description**: Configure application bootstrap with all middleware
**Acceptance Criteria**:
- [ ] ValidationPipe configured
- [ ] CORS configured
- [ ] Throttler configured
- [ ] Swagger configured
- [ ] Global exception filter applied
- [ ] Global interceptors applied
- [ ] App listens on PORT from environment
- [ ] Graceful shutdown handlers

### BOOT-002: Create App Module
**File**: `staygo-api/src/app.module.ts`
**Complexity**: Low
**Effort**: 30min
**Dependencies**: HOTELS-003, HEALTH-001, DB-012
**Description**: Create root application module
**Acceptance Criteria**:
- [ ] AppModule decorated with imports
- [ ] PrismaModule imported
- [ ] CacheModule imported
- [ ] ThrottlerModule imported
- [ ] HealthModule imported
- [ ] HotelsModule imported

### BOOT-003: Test API Endpoints Locally
**File**: Manual testing
**Complexity**: Medium
**Effort**: 1h
**Dependencies**: BOOT-001, BOOT-002
**Description**: Manual testing of all endpoints
**Acceptance Criteria**:
- [ ] GET /health returns healthy status
- [ ] GET /api/hotels returns paginated list
- [ ] GET /api/hotels/:id returns hotel details
- [ ] Filters work (location, price, rating, amenities, categories)
- [ ] Sorting works
- [ ] Pagination works
- [ ] Swagger UI accessible at /api/docs
- [ ] Error responses have correct format

---

## Phase 10: Testing (Week 4)

### TEST-001: Create Hotels Service Unit Tests
**File**: `staygo-api/src/modules/hotels/hotels.service.spec.ts`
**Complexity**: High
**Effort**: 2.5h
**Dependencies**: HOTELS-004
**Description**: Write comprehensive unit tests for HotelsService
**Acceptance Criteria**:
- [ ] Mock PrismaService and CacheService
- [ ] Test getHotels returns paginated data
- [ ] Test getHotels uses cache when available
- [ ] Test getHotels with all filters
- [ ] Test getHotelById returns correct data
- [ ] Test getHotelById throws NotFoundException
- [ ] Test buildWhereClause logic
- [ ] Test buildOrderBy logic
- [ ] Test mapToDTO transformation
- [ ] 80%+ coverage

### TEST-002: Create Hotels Controller Unit Tests
**File**: `staygo-api/src/modules/hotels/hotels.controller.spec.ts`
**Complexity**: Medium
**Effort**: 1.5h
**Dependencies**: HOTELS-009
**Description**: Write unit tests for HotelsController
**Acceptance Criteria**:
- [ ] Mock HotelsService
- [ ] Test findAll returns correct response
- [ ] Test findOne returns correct response
- [ ] Test findOne throws NotFoundException
- [ ] Test validation works
- [ ] 80%+ coverage

### TEST-003: Create Health Service Tests
**File**: `staygo-api/src/modules/health/health.service.spec.ts`
**Complexity**: Low
**Effort**: 45min
**Dependencies**: HEALTH-002
**Description**: Write unit tests for HealthService
**Acceptance Criteria**:
- [ ] Test check returns healthy when database is up
- [ ] Test check returns unhealthy when database is down
- [ ] Test response includes all required fields

### TEST-004: Create Cache Service Tests
**File**: `staygo-api/src/config/cache/cache.service.spec.ts`
**Complexity**: Low
**Effort**: 45min
**Dependencies**: CONFIG-001
**Description**: Write unit tests for CacheService
**Acceptance Criteria**:
- [ ] Test set and get operations
- [ ] Test TTL expiration
- [ ] Test delete operations
- [ ] Test flushAll operation
- [ ] Test getStats operation

### TEST-005: Create E2E Tests for Hotels API
**File**: `staygo-api/test/e2e/hotels.e2e-spec.ts`
**Complexity**: High
**Effort**: 3h
**Dependencies**: BOOT-003
**Description**: Write E2E tests for hotels endpoints
**Acceptance Criteria**:
- [ ] Setup test database
- [ ] Seed test data
- [ ] Test GET /api/hotels returns 200
- [ ] Test GET /api/hotels with filters
- [ ] Test GET /api/hotels/:id returns 200
- [ ] Test GET /api/hotels/:id returns 404 for non-existent
- [ ] Test validation errors return 400
- [ ] Test pagination works
- [ ] Cleanup after tests

### TEST-006: Create E2E Tests for Health
**File**: `staygo-api/test/e2e/health.e2e-spec.ts`
**Complexity**: Low
**Effort**: 30min
**Dependencies**: BOOT-003
**Description**: Write E2E tests for health endpoint
**Acceptance Criteria**:
- [ ] Test GET /health returns 200
- [ ] Test response includes all health checks
- [ ] Test database status reported correctly

---

## Phase 11: Docker & Deployment (Week 5)

### DOCKER-001: Create Dockerfile
**File**: `staygo-api/docker/Dockerfile`
**Complexity**: Medium
**Effort**: 1h
**Dependencies**: BOOT-003
**Description**: Create multi-stage Dockerfile for production
**Acceptance Criteria**:
- [ ] Stage 1: builder with node:20-alpine
- [ ] Install dependencies (production only)
- [ ] Build TypeScript
- [ ] Stage 2: production with node:20-alpine
- [ ] Copy only necessary files
- [ ] EXPOSE 3000
- [ ] Correct CMD to start app
- [ ] Optimize for image size

### DOCKER-002: Create Docker Compose
**File**: `staygo-api/docker/docker-compose.yml`
**Complexity**: Low
**Effort**: 30min
**Dependencies**: DOCKER-001
**Description**: Create docker-compose for local development
**Acceptance Criteria**:
- [ ] API service with volume mounts
- [ ] PostgreSQL service with persistence volume
- [ ] Environment variables configured
- [ ] Ports exposed (3000, 5432)
- [ ] Depends on database
- [ ] Health checks configured

### DOCKER-003: Create .dockerignore
**File**: `staygo-api/.dockerignore`
**Complexity**: Low
**Effort**: 15min
**Dependencies**: DOCKER-001
**Description**: Optimize Docker build context
**Acceptance Criteria**:
- [ ] node_modules ignored
- [ ] .git ignored
- [ ] .env ignored
- [ ] dist/ ignored
- [ ] *.log ignored
- [ ] prisma/migrations/ included
- [ ] Necessary files included

### DOCKER-004: Create Railway Configuration
**File**: `staygo-api/railway.json`
**Complexity**: Low
**Effort**: 30min
**Dependencies**: DOCKER-001
**Description**: Create Railway deployment configuration
**Acceptance Criteria**:
- [ ] Build configuration set to NIXPACKS
- [ ] Start command: node dist/index.js
- [ ] Health check path: /health
- [ ] Environment variables documented

---

## Phase 12: CI/CD & Monitoring (Week 5)

### CI-001: Create GitHub Actions Workflow
**File**: `staygo-api/.github/workflows/ci.yml`
**Complexity**: Medium
**Effort**: 1.5h
**Dependencies**: TEST-001 to TEST-006
**Description**: Create CI pipeline for automated testing
**Acceptance Criteria**:
- [ ] Triggers on push and pull_request
- [ ] Runs on ubuntu-latest
- [ ] Checks out code
- [ ] Sets up Node.js 20
- [ ] Installs dependencies
- [ ] Runs lint
- [ ] Runs unit tests
- [ ] Runs E2E tests
- [ ] Uploads coverage reports

### CI-002: Create GitHub Actions Deploy Workflow
**File**: `staygo-api/.github/workflows/deploy.yml`
**Complexity**: Medium
**Effort**: 1h
**Dependencies**: CI-001, DOCKER-004
**Description**: Create CD pipeline for deployment
**Acceptance Criteria**:
- [ ] Triggers on push to main
- [ ] Runs CI workflow first
- [ ] Deploys to Railway
- [ ] Uses Railway token from secrets
- [ ] Deployment confirmation

### MONITOR-001: Configure Structured Logging
**File**: `staygo-api/src/utils/logger.ts`
**Complexity**: Low
**Effort**: 30min
**Dependencies**: SETUP-002
**Description**: Configure Winston logger
**Acceptance Criteria**:
- [ ] Winston logger created
- [ ] Format: timestamp + JSON
- [ ] Default meta: service name
- [ ] Console transport
- [ ] File transport for errors
- [ ] File transport for all logs
- [ ] Log level from environment

### MONITOR-002: Create README
**File**: `staygo-api/README.md`
**Complexity**: Low
**Effort**: 1h
**Dependencies**: All previous tasks
**Description**: Create comprehensive documentation
**Acceptance Criteria**:
- [ ] Project description and tech stack
- [ ] Prerequisites (Node.js 20, PostgreSQL)
- [ ] Installation instructions
- [ ] Environment setup
- [ ] Development commands
- [ ] API endpoints documentation
- [ ] Testing instructions
- [ ] Deployment instructions
- [ ] Contributing guidelines

---

## Dependency Graph

```
SETUP-001 → SETUP-002 → SETUP-003 → SETUP-004 → SETUP-005
     ↓
SETUP-002 → CONFIG-001, CONFIG-002, CONFIG-003, CONFIG-004, CONFIG-005

SETUP-003 → DB-001 → DB-002 → DB-003 → DB-004 → DB-005
SETUP-003 → DB-001 → DB-006
DB-003, DB-006 → DB-007
DB-003 → DB-008, DB-009
DB-001 to DB-009 → DB-010 → DB-011, DB-012

DB-012 → HEALTH-001 → HEALTH-002 → HEALTH-001 → HEALTH-003

DB-012 + CONFIG-001 + SETUP-002 + CONFIG-002 → HOTELS-003
SETUP-002 + CONFIG-002 → HOTELS-001
None → HOTELS-002

HOTELS-003 + HOTELS-001 + HOTELS-002 + DB-012 + CONFIG-001 → HOTELS-004
HOTELS-004 → HOTELS-005, HOTELS-006, HOTELS-007, HOTELS-008

HOTELS-004 + HOTELS-001 + HOTELS-002 → HOTELS-009

None → COMMON-001, COMMON-002, COMMON-003

All → BOOT-002, BOOT-001 → BOOT-003

BOOT-001, BOOT-002 → BOOT-003 → DOCKER-001, DOCKER-002, DOCKER-003

HOTELS-004 → TEST-001
HOTELS-009 → TEST-002
HEALTH-002 → TEST-003
CONFIG-001 → TEST-004
BOOT-003 → TEST-005, TEST-006

TEST-001 to TEST-006 → CI-001 → CI-002
SETUP-002 → MONITOR-001
All → MONITOR-002
```

---

## Parallel Execution Opportunities

**Wave 1** (can run in parallel):
- SETUP-001, SETUP-004, SETUP-005

**Wave 2** (after SETUP-001):
- SETUP-002, SETUP-003

**Wave 3** (after SETUP-002):
- CONFIG-001, CONFIG-002, CONFIG-003, CONFIG-004, CONFIG-005, COMMON-001, COMMON-002, COMMON-003

**Wave 4** (after SETUP-003):
- DB-001 (then DB-002, DB-006 in parallel)

**Wave 5** (after DB-001):
- DB-003, DB-006 (in parallel)

**Wave 6** (after DB-003, DB-006):
- DB-004, DB-005, DB-007, DB-008, DB-009 (in parallel)

**Wave 7** (after DB-001 to DB-009):
- DB-010, DB-011, DB-012 (sequential but DB-010 and DB-012 can start together after DB-010 done)

**Wave 8** (after DB-012):
- HEALTH-001, HOTELS-001, HOTELS-002, HOTELS-003 (all in parallel)

**Wave 9** (after HEALTH-001):
- HEALTH-002

**Wave 10** (after HOTELS-003, HOTELS-001, HOTELS-002, DB-012, CONFIG-001):
- HOTELS-004

**Wave 11** (after HOTELS-004):
- HOTELS-005, HOTELS-006, HOTELS-007, HOTELS-008 (all in parallel)

**Wave 12** (after HOTELS-004, HOTELS-001, HOTELS-002):
- HOTELS-009

**Wave 13** (after HOTELS-004, HOTELS-009):
- TEST-001, TEST-002 (in parallel)

**Wave 14** (after HEALTH-002, CONFIG-001):
- TEST-003, TEST-004 (in parallel)

**Wave 15** (after BOOT-003):
- TEST-005, TEST-006 (in parallel)

**Wave 16** (after BOOT-003):
- DOCKER-001, DOCKER-002, DOCKER-003 (DOCKER-001, DOCKER-003 in parallel)

**Wave 17** (after all tests):
- CI-001 → CI-002

**Wave 18** (after SETUP-002):
- MONITOR-001 (can be done early)

**Wave 19** (after all):
- MONITOR-002

---

## Sprint Recommendations

**Sprint 1** (Foundation & Database):
- SETUP-001 to SETUP-005
- DB-001 to DB-009
- DB-010, DB-011, DB-012
- CONFIG-001, CONFIG-002, CONFIG-003, CONFIG-004, CONFIG-005
- COMMON-001, COMMON-002, COMMON-003
- Deliverable: Database schema complete, configuration layer ready

**Sprint 2** (Core API):
- HEALTH-001, HEALTH-002, HEALTH-003
- HOTELS-001, HOTELS-002, HOTELS-003
- HOTELS-004 to HOTELS-009
- BOOT-001, BOOT-002, BOOT-003
- Deliverable: Working API with all endpoints

**Sprint 3** (Testing & Quality):
- TEST-001 to TEST-006
- MONITOR-001
- Deliverable: 80%+ test coverage, documented API

**Sprint 4** (Deployment):
- DOCKER-001, DOCKER-002, DOCKER-003
- DOCKER-004
- CI-001, CI-002
- Deliverable: CI/CD pipeline, Docker images

**Sprint 5** (Final Polish):
- MONITOR-002
- Performance optimization
- Documentation review
- Deliverable: Production-ready API

---

## Task Files Summary

### Core Application Files
- `staygo-api/package.json` - Project configuration and dependencies
- `staygo-api/tsconfig.json` - TypeScript configuration
- `staygo-api/tsconfig.build.json` - TypeScript build configuration
- `staygo-api/nest-cli.json` - NestJS CLI configuration
- `staygo-api/jest.config.js` - Jest testing configuration
- `staygo-api/.env.example` - Environment variables template
- `staygo-api/.env` - Local environment variables
- `staygo-api/.gitignore` - Git ignore rules
- `staygo-api/.dockerignore` - Docker ignore rules

### Database Files
- `staygo-api/prisma/schema.prisma` - Prisma schema definition
- `staygo-api/prisma/seed.ts` - Database seed script
- `staygo-api/prisma/migrations/` - Database migration files

### Source Files
- `staygo-api/src/main.ts` - Application entry point
- `staygo-api/src/app.module.ts` - Root module
- `staygo-api/src/utils/logger.ts` - Winston logger utility

### Config Files
- `staygo-api/src/config/prisma/prisma.service.ts` - Prisma service
- `staygo-api/src/config/prisma/prisma.module.ts` - Prisma module
- `staygo-api/src/config/cache/cache.service.ts` - Cache service
- `staygo-api/src/config/cache/cache.module.ts` - Cache module
- `staygo-api/src/config/validation/validation.config.ts` - Validation config
- `staygo-api/src/config/swagger/swagger.config.ts` - Swagger config

### Common Files
- `staygo-api/src/common/filters/http-exception.filter.ts` - Exception filter
- `staygo-api/src/common/interceptors/request-id.interceptor.ts` - Request ID interceptor
- `staygo-api/src/common/interceptors/response-time.interceptor.ts` - Response time interceptor
- `staygo-api/src/common/interceptors/logging.interceptor.ts` - Logging interceptor

### Health Module Files
- `staygo-api/src/modules/health/health.module.ts` - Health module
- `staygo-api/src/modules/health/health.controller.ts` - Health controller
- `staygo-api/src/modules/health/health.service.ts` - Health service

### Hotels Module Files
- `staygo-api/src/modules/hotels/hotels.module.ts` - Hotels module
- `staygo-api/src/modules/hotels/hotels.controller.ts` - Hotels controller
- `staygo-api/src/modules/hotels/hotels.service.ts` - Hotels service
- `staygo-api/src/modules/hotels/dto/list-hotels.dto.ts` - List hotels DTO
- `staygo-api/src/modules/hotels/dto/hotel-response.dto.ts` - Response DTOs

### Test Files
- `staygo-api/src/modules/hotels/hotels.service.spec.ts` - Service unit tests
- `staygo-api/src/modules/hotels/hotels.controller.spec.ts` - Controller unit tests
- `staygo-api/src/modules/health/health.service.spec.ts` - Health service tests
- `staygo-api/src/config/cache/cache.service.spec.ts` - Cache service tests
- `staygo-api/test/e2e/hotels.e2e-spec.ts` - Hotels E2E tests
- `staygo-api/test/e2e/health.e2e-spec.ts` - Health E2E tests

### Docker & CI/CD Files
- `staygo-api/docker/Dockerfile` - Docker image
- `staygo-api/docker/docker-compose.yml` - Docker Compose
- `staygo-api/railway.json` - Railway config
- `staygo-api/.github/workflows/ci.yml` - CI pipeline
- `staygo-api/.github/workflows/deploy.yml` - CD pipeline

### Documentation
- `staygo-api/README.md` - Project documentation

---

## Total Effort Breakdown

| Phase | Tasks | Total Hours |
|-------|-------|-------------|
| Setup | 5 | 2h 15min |
| Database | 12 | 9h 30min |
| Configuration | 6 | 4h 15min |
| Health | 3 | 1h 15min |
| Hotels DTOs | 3 | 2h 30min |
| Hotels Service | 5 | 8h |
| Hotels Controller | 1 | 1h 30min |
| Common Layer | 4 | 2h |
| Bootstrap | 3 | 2h 30min |
| Testing | 6 | 8h 30min |
| Docker | 4 | 3h |
| CI/CD & Monitoring | 3 | 2h 30min |
| Documentation | 1 | 1h |
| **TOTAL** | **56** | **~81 hours** |

---

## Notes

- All task descriptions are in Portuguese per project conventions
- All acceptance criteria are specific and testable
- No task exceeds 4 hours of effort
- Dependencies are clearly mapped
- Parallel execution opportunities are identified
- Testing is integrated throughout the implementation
- The backend is designed to be production-ready with proper error handling, logging, and monitoring
