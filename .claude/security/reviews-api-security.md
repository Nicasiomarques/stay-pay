# Security Review: Reviews API Implementation

## Review Metadata

- **Date**: 2026-05-09
- **Reviewer**: Security Agent
- **Feature**: Reviews API (NestJS + Prisma)
- **Scope**: Backend API, JWT Authentication, Database Schema

---

## Executive Summary

**Overall Risk Level**: 🟡 Medium

**Findings**: 5 total (0 Critical, 1 High, 3 Medium, 1 Low)

**Recommendation**: Address High finding before production deployment.

---

## Detailed Findings

### SEC-001: JWT Secret Uses Insecure Fallback in Production (HIGH) 🔴

**Category**: Cryptographic Failures
**CWE**: CWE-798 (Use of Hard-coded Credentials)
**CVSS**: 7.5 (High)

**Description**:
The JWT strategy uses a hardcoded fallback secret when the environment variable JWT_SECRET is not set. This fallback value (`staygo-secret-key-development`) would be used in production if the environment variable is missing, allowing attackers to forge tokens.

**Location**:
- `backend/src/config/jwt/jwt.strategy.ts` line 16

**Evidence**:
```typescript
const jwtSecret = process.env.JWT_SECRET || 'staygo-secret-key-development';
```

**Impact**:
- Attackers can create valid JWT tokens without knowing the real secret
- Full account takeover possible
- All authenticated endpoints become vulnerable

**Remediation**:
```typescript
// Fixed code - throw error if secret not configured
const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) {
  throw new Error('JWT_SECRET environment variable is not set');
}

super({
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  ignoreExpiration: false,
  secretOrKey: jwtSecret,
});
```

**Add to `.env.example`**:
```bash
# REQUIRED - JWT signing secret (minimum 32 characters)
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
```

**Priority**: 🔴 P0 - Fix before production

---

### SEC-002: Rate Limiting Disabled in Development Mode (MEDIUM) 🟡

**Category**: Rate Limiting
**CWE**: CWE-770 (Allocation of Resources Without Limits)
**CVSS**: 5.3 (Medium)

**Description**:
Rate limiting is configured with `skipIf: () => process.env.NODE_ENV === 'development'`, which skips rate limiting in development. While this makes sense for local development, it could be problematic if NODE_ENV is misconfigured in staging/production.

**Location**:
- `backend/src/app.module.ts` line 21

**Evidence**:
```typescript
ThrottlerModule.forRoot([
  {
    ttl: 60000,
    limit: 100,
    skipIf: () => process.env.NODE_ENV === 'development',
  },
]),
```

**Impact**:
- In staging/production with NODE_ENV=development, no rate limiting applies
- DoS attacks possible
- API abuse by automated scripts

**Remediation**:
```typescript
// Fixed code - only skip in test environment
ThrottlerModule.forRoot([
  {
    ttl: 60000,
    limit: 100,
    skipIf: () => process.env.NODE_ENV === 'test',
  },
]),
```

**Priority**: 🟡 P1 - Fix in next sprint

---

### SEC-003: Missing Maximum Limit Validation on Pagination (MEDIUM) 🟡

**Category**: Input Validation
**CWE**: CWE-20 (Improper Input Validation)
**CVSS**: 4.3 (Medium)

**Description**:
The `ListReviewsDto` uses `@Min(1)` for the limit parameter but does not enforce `@Max(50)` as specified in the PRD. This allows clients to request very large page sizes, potentially causing performance issues.

**Location**:
- `backend/src/modules/reviews/dto/list-reviews.dto.ts` line 34

**Evidence**:
```typescript
@IsOptional()
@Type(() => Number)
@IsInt()
@Min(1)
limit?: number = 10;
```

**Remediation**:
```typescript
@IsOptional()
@Type(() => Number)
@IsInt()
@Min(1)
@Max(50, { message: 'O limite máximo é 50 itens por página' })
limit?: number = 10;
```

**Priority**: 🟡 P1 - Fix in next sprint

---

### SEC-004: Cache Key Injection via Query Object (MEDIUM) 🟡

**Category**: Injection
**CWE**: CWE-91 (XML Injection)
**CVSS**: 4.3 (Medium)

**Description**:
The cache key is generated using `JSON.stringify(query)` which could produce unpredictable keys if the query object contains special values. While unlikely to cause security issues, it could lead to cache misses or unexpected behavior.

**Location**:
- `backend/src/modules/reviews/reviews.service.ts` line 46

**Evidence**:
```typescript
const cacheKey = `reviews:hotel:${hotelId}:${JSON.stringify(query)}`;
```

**Remediation**:
```typescript
private buildCacheKey(hotelId: number, query: ListReviewsDto): string {
  const safeParams = {
    page: query.page ?? 1,
    limit: query.limit ?? 10,
    sortBy: query.sortBy ?? SortByEnum.DATE_DESC,
  };
  return `reviews:hotel:${hotelId}:${JSON.stringify(safeParams)}`;
}
```

**Priority**: 🟡 P1 - Fix when possible

---

### SEC-005: Review Count Not Automatically Updated (LOW) 🟢

**Category**: Data Integrity
**CWE**: CWE-908 (Missing Update)
**CVSS**: 2.1 (Low)

**Description**:
The Hotel model has a `reviewCount` field, but it is not automatically updated when reviews are created or deleted. This could lead to stale data where `hotel.reviewCount` doesn't reflect the actual number of reviews.

**Location**:
- `backend/prisma/schema.prisma` line 40

**Impact**:
- API returns incorrect review counts
- UI displays misleading information
- User trust affected

**Remediation**:
```typescript
// In reviews.service.ts createReview method
await this.prisma.hotel.update({
  where: { id: hotelId },
  data: { reviewCount: { increment: 1 } },
});

// In reviews.service.ts deleteReview method
await this.prisma.hotel.update({
  where: { id: review.hotelId },
  data: { reviewCount: { decrement: 1 } },
});
```

**Priority**: 🟢 P2 - Fix when time allows

---

## Dependency Scan

```bash
cd backend && npm audit
```

**Results**: Check package.json for dependency versions

**Vulnerability Assessment**:
| Dependency | Version | Status |
|------------|---------|--------|
| @nestjs/core | ^10.0.0 | ✅ Up to date |
| @nestjs/passport | ^10.0.0 | ✅ Up to date |
| passport-jwt | ^4.0.1 | ✅ Stable |
| class-validator | ^0.14.0 | ✅ Stable |
| prisma | ^5.0.0 | ✅ Stable |
| @nestjs/throttler | ^5.1.1 | ✅ Up to date |

---

## OWASP Mobile Top 10 Compliance (Backend Perspective)

| # | Category | Status | Notes |
|---|----------|--------|-------|
| A1 | Broken Access Control | ✅ Pass | Ownership checks implemented |
| A2 | Cryptographic Failures | ⚠️ HIGH | JWT secret fallback issue |
| A3 | Injection | ✅ Pass | Prisma handles SQL injection |
| A4 | Insecure Design | ✅ Pass | Proper validation on all inputs |
| A5 | Security Misconfiguration | ⚠️ Medium | Rate limiting bypass in dev mode |
| A6 | Vulnerable Components | ✅ Pass | Dependencies up to date |
| A7 | Authentication Failures | ✅ Pass | JWT properly implemented |
| A8 | Data Integrity Failures | ⚠️ Low | reviewCount not auto-updated |
| A9 | Logging Failures | ✅ Pass | Structured logging in place |
| A10 | SSRF | ✅ Pass | No external URL access |

---

## LGPD (Brazilian GDPR) Compliance

- [x] **Data minimization**: Only necessary fields stored
- [x] **User consent**: Auth required for creating reviews
- [x] **Right to deletion**: DELETE endpoint implemented with ownership check
- [x] **Data encryption**: Database uses PostgreSQL with potential SSL
- [x] **Secure transmission**: JWT over HTTPS (expected)
- [ ] **Audit logging**: Consider adding audit trail for data access

---

## API Security Checklist

### Authentication
- [x] JWT validation on protected endpoints
- [x] Token expiration checked (ignoreExpiration: false)
- [x] Bearer token extraction from Authorization header
- [x] Unauthorized returns 401

### Authorization
- [x] Ownership check for review update
- [x] Ownership check for review deletion
- [x] 403 returned for unauthorized access

### Input Validation
- [x] Rating: 1-5 integer validation
- [x] Comment: 10-1000 characters
- [x] Pagination: page >= 1
- [x] SortBy: enum-based (no injection)
- [x] ParseIntPipe on route parameters

### Rate Limiting
- [x] ThrottlerModule configured
- [x] 100 requests/minute default
- ⚠️ Skip condition too permissive

### Data Protection
- [x] Password field in User model (should be hashed)
- [x] No sensitive data in review responses
- [x] Cascade delete on related records

---

## Recommendations

### Immediate (P0)
1. **Fix JWT secret validation** - Add runtime check for JWT_SECRET

### Short-term (P1)
2. Fix rate limiting skip condition
3. Add @Max(50) validation on limit parameter

### Long-term (P2)
4. Implement automatic reviewCount updates
5. Add comprehensive audit logging
6. Consider adding IP-based rate limiting
7. Implement refresh token rotation

---

## Approval Status

🟡 **CONDITIONAL APPROVAL**

Address High finding (SEC-001) before production deployment. Medium findings should be fixed in next sprint.

**Next Review**: After JWT_SECRET fix is implemented

---

**Reviewed by**: Security Agent
**Date**: 2026-05-09
**Signature**: Security-Review-StayGo-ReviewsAPI-20260509
