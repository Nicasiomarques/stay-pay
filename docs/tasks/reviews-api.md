# Task Breakdown: Reviews API Backend

## Overview
- Total tasks: 38
- Estimated effort: ~60 hours
- Critical path: DB-001 to TEST-006
- Implementation timeline: 4 weeks
- Dependencies: Hotels API already completed (infrastructure ready)
- **Status:** ✅ Completed
- **Completion Date:** 2026-05-10

> **Nota:** Todas as tasks foram implementadas. O backend da Reviews API está operacional em `backend/`.

---

## Phase 1: Database Layer (Week 1)

### DB-001: Update Prisma Schema - Add User Model
**File**: `staygo-api/prisma/schema.prisma`
**Complexity**: Low
**Effort**: 45min
**Dependencies**: None (existing Hotels API schema)
**Description**: Add User model to existing Prisma schema for authentication
**Acceptance Criteria**:
- [ ] User model with id, email (unique), name, password, avatar
- [ ] createdAt and updatedAt timestamps
- [ ] One-to-many relationship to Review defined
- [ ] Table mapped to "users"

### DB-002: Update Prisma Schema - Add Review Model
**File**: `staygo-api/prisma/schema.prisma`
**Complexity**: Medium
**Effort**: 1h
**Dependencies**: DB-001
**Description**: Add Review model with relationships to User and Hotel
**Acceptance Criteria**:
- [ ] Review model with id, hotelId (FK), userId (FK), rating (1-5), comment (Text)
- [ ] createdAt and updatedAt timestamps
- [ ] Many-to-one relationship to Hotel with cascade delete
- [ ] Many-to-one relationship to User with cascade delete
- [ ] Unique constraint on (hotelId, userId) - one review per user per hotel
- [ ] Indexes on hotelId, userId, createdAt, rating
- [ ] Table mapped to "reviews"

### DB-003: Create Database Migration for Reviews
**File**: `staygo-api/prisma/migrations/` (auto-generated)
**Complexity**: Medium
**Effort**: 45min
**Dependencies**: DB-002
**Description**: Generate and apply Prisma migration for User and Review models
**Acceptance Criteria**:
- [ ] `prisma migrate dev --name add_reviews` executed
- [ ] users table created in PostgreSQL
- [ ] reviews table created with all constraints
- [ ] All indexes applied
- [ ] Prisma Client regenerated

### DB-004: Create Review Seed Data
**File**: `staygo-api/prisma/seed.ts` (update existing)
**Complexity**: Medium
**Effort**: 1.5h
**Dependencies**: DB-003
**Description**: Add sample users and reviews to seed script
**Acceptance Criteria**:
- [ ] At least 5 sample users created with different profiles
- [ ] At least 30 sample reviews distributed across hotels
- [ ] Reviews include various ratings (1-5) and realistic comments
- [ ] Some users have multiple reviews (different hotels)
- [ ] Seed executes successfully

---

## Phase 2: JWT Authentication Layer (Week 1)

### JWT-001: Create JWT Strategy
**File**: `staygo-api/src/config/jwt/jwt.strategy.ts`
**Complexity**: Medium
**Effort**: 1h
**Dependencies**: DB-003
**Description**: Implement JWT strategy for authentication
**Acceptance Criteria**:
- [ ] JwtStrategy extends PassportStrategy(Strategy)
- [ ] Extract JWT from Authorization header (Bearer token)
- [ ] Validate JWT secret from environment (JWT_SECRET)
- [ ] Return user payload with id, email, name
- [ ] Handle token expiration

### JWT-002: Create JWT Auth Guard
**File**: `staygo-api/src/config/jwt/jwt-auth.guard.ts`
**Complexity**: Low
**Effort**: 30min
**Dependencies**: JWT-001
**Description**: Create JWT authentication guard
**Acceptance Criteria**:
- [ ] JwtAuthGuard extends AuthGuard('jwt')
- [ ] Can be applied to controller methods with @UseGuards
- [ ] Returns 401 Unauthorized for missing/invalid tokens

### JWT-003: Create CurrentUser Decorator
**File**: `staygo-api/src/common/decorators/current-user.decorator.ts`
**Complexity**: Low
**Effort**: 30min
**Dependencies**: JWT-001
**Description**: Create decorator to extract current user from request
**Acceptance Criteria**:
- [ ] CurrentUser decorator created with createParamDecorator
- [ ] Extracts user from request.user
- [ ] Can be used in controller methods to get user data

### JWT-004: Create JWT Module
**File**: `staygo-api/src/config/jwt/jwt.module.ts`
**Complexity**: Low
**Effort**: 30min
**Dependencies**: JWT-001, JWT-002
**Description**: Create NestJS JWT module
**Acceptance Criteria**:
- [ ] JwtModule imports PassportModule
- [ ] JwtStrategy provided
- [ ] Exports PassportModule for use in other modules
- [ ] Can be imported by ReviewsModule

---

## Phase 3: Reviews Module - DTOs (Week 2)

### REV-001: Create CreateReviewDto
**File**: `staygo-api/src/modules/reviews/dto/create-review.dto.ts`
**Complexity**: Low
**Effort**: 45min
**Dependencies**: JWT-001
**Description**: Create DTO for creating new reviews
**Acceptance Criteria**:
- [ ] rating: @IsInt(), @Min(1), @Max(5) with Portuguese error message
- [ ] comment: @IsString(), @Length(10, 1000) with Portuguese error message
- [ ] @ApiProperty decorators for Swagger documentation
- [ ] Example values defined for API documentation

### REV-002: Create UpdateReviewDto
**File**: `staygo-api/src/modules/reviews/dto/update-review.dto.ts`
**Complexity**: Low
**Effort**: 45min
**Dependencies**: REV-001
**Description**: Create DTO for updating reviews (partial update)
**Acceptance Criteria**:
- [ ] rating: @IsOptional(), @IsInt(), @Min(1), @Max(5)
- [ ] comment: @IsOptional(), @IsString(), @Length(10, 1000)
- [ ] Both fields optional for partial updates
- [ ] @ApiPropertyOptional decorators for Swagger

### REV-003: Create ListReviewsDto
**File**: `staygo-api/src/modules/reviews/dto/list-reviews.dto.ts`
**Complexity**: Low
**Effort**: 45min
**Dependencies**: REV-001
**Description**: Create DTO for listing reviews with pagination and sorting
**Acceptance Criteria**:
- [ ] page: @IsOptional(), @IsInt(), @Min(1), default 1
- [ ] limit: @IsOptional(), @IsInt(), @Min(1), default 10, max 50
- [ ] sortBy: @IsOptional(), @IsEnum(SortByEnum)
- [ ] SortByEnum: DATE_ASC, DATE_DESC, RATING_ASC, RATING_DESC
- [ ] @Type transform applied for numeric fields
- [ ] @ApiPropertyOptional decorators for Swagger

### REV-004: Create ReviewResponseDto
**File**: `staygo-api/src/modules/reviews/dto/review-response.dto.ts`
**Complexity**: Medium
**Effort**: 1h
**Dependencies**: REV-001
**Description**: Create response DTOs for all review endpoints
**Acceptance Criteria**:
- [ ] UserDto with id, name, avatar (optional)
- [ ] ReviewDto with all review fields
- [ ] ReviewsListResponseDto with reviews array and meta
- [ ] ReviewResponseDto wrapping single review
- [ ] RatingAverageDto with averageRating, totalReviews, ratingDistribution
- [ ] ReviewDetailResponseDto with hotelName included
- [ ] @ApiProperty decorators on all fields

---

## Phase 4: Reviews Module - Service (Week 2)

### REV-005: Create Reviews Service - Core Methods
**File**: `staygo-api/src/modules/reviews/reviews.service.ts`
**Complexity**: High
**Effort**: 2.5h
**Dependencies**: REV-004, DB-003, JWT-001
**Description**: Implement ReviewsService with business logic
**Acceptance Criteria**:
- [ ] getReviewsByHotel(hotelId, query) method
- [ ] getAverageRating(hotelId) method
- [ ] createReview(hotelId, createReviewDto, userId) method
- [ ] getReviewById(id) method
- [ ] updateReview(id, updateReviewDto, userId) method
- [ ] deleteReview(id, userId) method
- [ ] Cache TTL constants: 60 seconds
- [ ] Cache integration for all read operations

### REV-006: Implement Cache Logic
**File**: `staygo-api/src/modules/reviews/reviews.service.ts`
**Complexity**: Medium
**Effort**: 1.5h
**Dependencies**: REV-005
**Description**: Implement caching for reviews and ratings
**Acceptance Criteria**:
- [ ] Cache keys: reviews:hotel:{hotelId}:{query}, rating:hotel:{hotelId}
- [ ] Cache hit returns cached data
- [ ] Cache miss queries database and stores result
- [ ] Cache invalidation on create/update/delete
- [ ] delPattern for pagination variants

### REV-007: Implement buildOrderBy
**File**: `staygo-api/src/modules/reviews/reviews.service.ts`
**Complexity**: Low
**Effort**: 30min
**Dependencies**: REV-005
**Description**: Implement sorting logic
**Acceptance Criteria**:
- [ ] date-asc: createdAt ascending
- [ ] date-desc: createdAt descending
- [ ] rating-asc: rating ascending
- [ ] rating-desc: rating descending
- [ ] Default: date-desc

### REV-008: Implement MapToDTO
**File**: `staygo-api/src/modules/reviews/reviews.service.ts`
**Complexity**: Medium
**Effort**: 1h
**Dependencies**: REV-005
**Description**: Implement entity to DTO transformation
**Acceptance Criteria**:
- [ ] mapToDTO transforms Review entity to ReviewDto
- [ ] Formats timestamps to ISO strings
- [ ] Includes user data
- [ ] mapToDTOs handles array transformation

### REV-009: Implement Authorization Logic
**File**: `staygo-api/src/modules/reviews/reviews.service.ts`
**Complexity**: Medium
**Effort**: 1h
**Dependencies**: REV-005
**Description**: Implement ownership verification for update/delete
**Acceptance Criteria**:
- [ ] updateReview checks review.userId === userId
- [ ] deleteReview checks review.userId === userId
- [ ] Throws ForbiddenException for non-owner attempts
- [ ] Throws NotFoundException for non-existent reviews
- [ ] Error messages in Portuguese

---

## Phase 5: Reviews Module - Controller (Week 2-3)

### REV-010: Create Reviews Controller
**File**: `staygo-api/src/modules/reviews/reviews.controller.ts`
**Complexity**: High
**Effort**: 2h
**Dependencies**: REV-005, REV-001, REV-002, REV-003, REV-004, JWT-002, JWT-003
**Description**: Implement Reviews controller with all endpoints
**Acceptance Criteria**:
- [ ] GET /hotels/:hotelId/reviews with pagination
- [ ] GET /hotels/:hotelId/reviews/average
- [ ] POST /hotels/:hotelId/reviews with JwtAuthGuard
- [ ] GET /reviews/:id
- [ ] PUT /reviews/:id with JwtAuthGuard
- [ ] DELETE /reviews/:id with JwtAuthGuard and @HttpCode(204)
- [ ] @ApiTags('Reviews') applied
- [ ] @ApiBearerAuth on protected endpoints
- [ ] @ApiOperation, @ApiResponse, @ApiParam, @ApiQuery decorators
- [ ] Error responses handled properly

---

## Phase 6: Reviews Module Setup (Week 3)

### REV-011: Create Reviews Module
**File**: `staygo-api/src/modules/reviews/reviews.module.ts`
**Complexity**: Low
**Effort**: 30min
**Dependencies**: REV-005, JWT-004
**Description**: Create Reviews module structure
**Acceptance Criteria**:
- [ ] ReviewsModule created
- [ ] PrismaModule imported
- [ ] CacheModule imported
- [ ] JwtModule imported
- [ ] ReviewsController registered
- [ ] ReviewsService provided
- [ ] Module exported

### REV-012: Integrate Reviews Module
**File**: `staygo-api/src/app.module.ts`
**Complexity**: Low
**Effort**: 15min
**Dependencies**: REV-011
**Description**: Import ReviewsModule into root module
**Acceptance Criteria**:
- [ ] ReviewsModule imported in AppModule
- [ ] All review endpoints accessible

---

## Phase 7: Testing (Week 3-4)

### TEST-001: Create Reviews Service Unit Tests
**File**: `staygo-api/src/modules/reviews/reviews.service.spec.ts`
**Complexity**: High
**Effort**: 2.5h
**Dependencies**: REV-005
**Description**: Write comprehensive unit tests for ReviewsService
**Acceptance Criteria**:
- [ ] Mock PrismaService and CacheService
- [ ] Test getReviewsByHotel returns paginated data
- [ ] Test getReviewsByHotel uses cache
- [ ] Test getReviewsByHotel throws NotFoundException for non-existent hotel
- [ ] Test getAverageRating calculates correctly
- [ ] Test getAverageRating handles no reviews
- [ ] Test createReview creates review successfully
- [ ] Test createReview throws ConflictException for duplicate
- [ ] Test createReview throws NotFoundException for non-existent hotel
- [ ] Test updateReview updates when owner
- [ ] Test updateReview throws ForbiddenException when not owner
- [ ] Test deleteReview deletes when owner
- [ ] Test deleteReview throws ForbiddenException when not owner
- [ ] Test buildOrderBy logic
- [ ] 80%+ coverage

### TEST-002: Create Reviews Controller Unit Tests
**File**: `staygo-api/src/modules/reviews/reviews.controller.spec.ts`
**Complexity**: Medium
**Effort**: 1.5h
**Dependencies**: REV-010
**Description**: Write unit tests for ReviewsController
**Acceptance Criteria**:
- [ ] Mock ReviewsService
- [ ] Test findAll returns correct response
- [ ] Test getAverageRating returns correct response
- [ ] Test create returns 201 with review
- [ ] Test findOne returns review details
- [ ] Test update returns updated review
- [ ] Test delete returns 204
- [ ] Test authorization guards applied correctly
- [ ] 80%+ coverage

### TEST-003: Create E2E Tests for Reviews API
**File**: `staygo-api/test/e2e/reviews.e2e-spec.ts`
**Complexity**: High
**Effort**: 3h
**Dependencies**: REV-012
**Description**: Write E2E tests for all reviews endpoints
**Acceptance Criteria**:
- [ ] Setup test database with fixtures
- [ ] Test GET /api/hotels/:hotelId/reviews returns 200
- [ ] Test GET /api/hotels/:hotelId/reviews with pagination
- [ ] Test GET /api/hotels/:hotelId/reviews with sorting
- [ ] Test GET /api/hotels/:hotelId/reviews returns 404 for non-existent hotel
- [ ] Test GET /api/hotels/:hotelId/reviews/average returns 200
- [ ] Test GET /api/hotels/:hotelId/reviews/average returns correct distribution
- [ ] Test POST /api/hotels/:hotelId/reviews returns 201 with token
- [ ] Test POST /api/hotels/:hotelId/reviews returns 401 without token
- [ ] Test POST /api/hotels/:hotelId/reviews returns 400 for invalid rating
- [ ] Test POST /api/hotels/:hotelId/reviews returns 409 for duplicate
- [ ] Test POST /api/hotels/:hotelId/reviews returns 400 for short comment
- [ ] Test GET /api/reviews/:id returns 200
- [ ] Test GET /api/reviews/:id returns 404 for non-existent
- [ ] Test PUT /api/reviews/:id returns 200 for owner
- [ ] Test PUT /api/reviews/:id returns 403 for non-owner
- [ ] Test DELETE /api/reviews/:id returns 204 for owner
- [ ] Test DELETE /api/reviews/:id returns 403 for non-owner
- [ ] Cleanup after tests

### TEST-004: Create JWT Authentication Tests
**File**: `staygo-api/test/e2e/auth-reviews.e2e-spec.ts`
**Complexity**: Medium
**Effort**: 1.5h
**Dependencies**: TEST-003
**Description**: Write E2E tests specifically for JWT authentication
**Acceptance Criteria**:
- [ ] Test protected endpoints reject invalid tokens
- [ ] Test protected endpoints accept valid tokens
- [ ] Test token extraction from Authorization header
- [ ] Test expired token handling
- [ ] Test current user extraction in controller

---

## Phase 8: Documentation & Polish (Week 4)

### DOC-001: Update Swagger Documentation
**File**: `staygo-api/src/config/swagger/swagger.config.ts` (update existing)
**Complexity**: Low
**Effort**: 30min
**Dependencies**: REV-010
**Description**: Add Reviews to Swagger documentation
**Acceptance Criteria**:
- [ ] Reviews module included in Swagger
- [ ] All review endpoints documented
- [ ] Auth endpoints shown as protected
- [ ] Request/response schemas accurate

### DOC-002: Create API Documentation
**File**: `staygo-api/docs/reviews-api.md`
**Complexity**: Low
**Effort**: 1h
**Dependencies**: REV-012
**Description**: Create standalone API documentation for Reviews
**Acceptance Criteria**:
- [ ] All endpoints listed with path, method, description
- [ ] Request/response examples included
- [ ] Authentication requirements documented
- [ ] Error codes and messages listed

### DOC-003: Update README
**File**: `staygo-api/README.md` (update existing)
**Complexity**: Low
**Effort**: 30min
**Dependencies**: DOC-001
**Description**: Update README with Reviews API information
**Acceptance Criteria**:
- [ ] Reviews API endpoints added to documentation
- [ ] Authentication section updated
- [ ] New environment variables documented

---

## Dependency Graph

```
DB-001 → DB-002 → DB-003 → DB-004

DB-003 → JWT-001 → JWT-002 → JWT-003 → JWT-004

JWT-001 → REV-001 → REV-002 → REV-003 → REV-004

DB-003 + JWT-001 + REV-004 → REV-005 → REV-006, REV-007, REV-008, REV-009
REV-001 + REV-002 + REV-003 + REV-004 + REV-005 + JWT-002 + JWT-003 → REV-010

REV-005 + JWT-004 → REV-011 → REV-012

REV-005 → TEST-001
REV-010 → TEST-002
REV-012 → TEST-003 → TEST-004

REV-010 → DOC-001 → DOC-002 → DOC-003
```

---

## Parallel Execution Opportunities

**Wave 1** (can run in parallel):
- DB-001, DB-002 (database models)

**Wave 2** (after DB-001, DB-002):
- DB-003, DB-004 (migration and seed)

**Wave 3** (after DB-003):
- JWT-001, JWT-002, JWT-003 (in parallel)

**Wave 4** (after JWT-001):
- JWT-004

**Wave 5** (after JWT-001):
- REV-001, REV-002, REV-003 (in parallel - DTOs)

**Wave 6** (after REV-001 to REV-003):
- REV-004 (Response DTOs)

**Wave 7** (after REV-004, DB-003, JWT-001):
- REV-005 (Service core)

**Wave 8** (after REV-005):
- REV-006, REV-007, REV-008, REV-009 (in parallel)

**Wave 9** (after REV-005, REV-001 to REV-004, JWT-002, JWT-003):
- REV-010 (Controller)

**Wave 10** (after REV-005, JWT-004):
- REV-011 (Module)

**Wave 11** (after REV-011):
- REV-012 (Integration)

**Wave 12** (after REV-005):
- TEST-001 (Service tests)

**Wave 13** (after REV-010):
- TEST-002 (Controller tests)

**Wave 14** (after REV-012):
- TEST-003, TEST-004 (E2E tests)

**Wave 15** (after REV-010):
- DOC-001, DOC-002, DOC-003 (Documentation)

---

## Sprint Recommendations

**Sprint 1** (Database & Authentication):
- DB-001 to DB-004
- JWT-001 to JWT-004
- Deliverable: User and Review models, JWT auth ready

**Sprint 2** (DTOs & Service):
- REV-001 to REV-009
- Deliverable: ReviewsService with full CRUD

**Sprint 3** (Controller & Integration):
- REV-010 to REV-012
- Deliverable: All endpoints working

**Sprint 4** (Testing & Documentation):
- TEST-001 to TEST-004
- DOC-001 to DOC-003
- Deliverable: 80%+ coverage, documented API

---

## Task Files Summary

### Database Files
- `staygo-api/prisma/schema.prisma` - Updated with User and Review models
- `staygo-api/prisma/seed.ts` - Updated with sample users and reviews
- `staygo-api/prisma/migrations/` - New migration files

### JWT Configuration Files
- `staygo-api/src/config/jwt/jwt.strategy.ts` - JWT strategy implementation
- `staygo-api/src/config/jwt/jwt-auth.guard.ts` - Auth guard
- `staygo-api/src/config/jwt/jwt.module.ts` - JWT module
- `staygo-api/src/common/decorators/current-user.decorator.ts` - Current user decorator

### Reviews Module Files
- `staygo-api/src/modules/reviews/reviews.module.ts` - Reviews module
- `staygo-api/src/modules/reviews/reviews.controller.ts` - Reviews controller
- `staygo-api/src/modules/reviews/reviews.service.ts` - Reviews service
- `staygo-api/src/modules/reviews/dto/create-review.dto.ts` - Create DTO
- `staygo-api/src/modules/reviews/dto/update-review.dto.ts` - Update DTO
- `staygo-api/src/modules/reviews/dto/list-reviews.dto.ts` - List DTO
- `staygo-api/src/modules/reviews/dto/review-response.dto.ts` - Response DTOs

### Test Files
- `staygo-api/src/modules/reviews/reviews.service.spec.ts` - Service unit tests
- `staygo-api/src/modules/reviews/reviews.controller.spec.ts` - Controller unit tests
- `staygo-api/test/e2e/reviews.e2e-spec.ts` - Reviews E2E tests
- `staygo-api/test/e2e/auth-reviews.e2e-spec.ts` - Auth E2E tests

### Documentation Files
- `staygo-api/src/config/swagger/swagger.config.ts` - Updated Swagger config
- `staygo-api/docs/reviews-api.md` - Standalone API docs
- `staygo-api/README.md` - Updated README

---

## Total Effort Breakdown

| Phase | Tasks | Total Hours |
|-------|-------|-------------|
| Database | 4 | 4h |
| JWT Auth | 4 | 3h |
| DTOs | 4 | 3h |
| Service | 5 | 6h 30min |
| Controller | 1 | 2h |
| Module Setup | 2 | 45min |
| Testing | 4 | 8h 30min |
| Documentation | 3 | 2h |
| **TOTAL** | **38** | **~60 hours** |

---

## Notes

- All task descriptions are in Portuguese per project conventions
- All acceptance criteria are specific and testable
- No task exceeds 4 hours of effort
- Dependencies are clearly mapped
- Parallel execution opportunities are identified
- Testing is integrated throughout the implementation
- JWT authentication requires existing Users table (can be created via migration)
- Reviews API builds on existing Hotels API infrastructure (Prisma, Cache, Validation already configured)
- Error handling follows same patterns as Hotels API
- Cache strategy uses 60s TTL for quick rating updates

---

## Technical Dependencies

### Existing Infrastructure (from Hotels API)
- NestJS framework and project structure
- Prisma ORM with PostgreSQL
- Node-cache for local caching
- class-validator + class-transformer
- Swagger/OpenAPI setup
- Global exception filter
- Rate limiting (ThrottlerModule)

### New Components for Reviews API
- User model (new)
- Review model (new)
- JWT authentication (new)
- Reviews module (new)
- All DTOs (new)
- All tests (new)

### Environment Variables (existing + new)
```bash
# Existing
DATABASE_URL, NODE_ENV, PORT, ALLOWED_ORIGINS, LOG_LEVEL, API_VERSION

# New for JWT
JWT_SECRET="your-super-secret-jwt-key"
JWT_EXPIRATION="7d"
```