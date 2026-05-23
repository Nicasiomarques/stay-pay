# Task Breakdown: Login Flow - Token Refresh Interceptor

## Overview

This task breakdown focuses on implementing the critical missing piece of the authentication flow: the **401 interceptor for automatic token refresh**. The TDD confirms that most authentication features (login, register, logout, route protection, etc.) are already implemented. The primary gap is the automatic token refresh mechanism in the HTTP client.

**Total Tasks**: 8
**Total Estimated Effort**: ~8 hours
**Critical Path**: FE-001 -> FE-002 -> FE-003 -> T-001 -> T-002

---

## Backend Tasks (MirageJS)

### BE-001: Enhance Auth Refresh Route Response
**File**: `src/mocks/routes/auth.ts`
**Complexity**: Low
**Effort**: 30 minutes
**Dependencies**: None
**Priority**: High
**Target Agent**: Backend

**Description**:
Update the `/api/auth/refresh` mock endpoint to include the `expiresAt` field in the response, matching the DTO contract and TDD specification.

**Acceptance Criteria**:
- [ ] Response includes `expiresAt: string` field
- [ ] Response format matches `RefreshTokenResponseDTO`
- [ ] Token generation logic remains unchanged
- [ ] 400ms latency is preserved (inherited from server config)

**Changes Required**:
```javascript
// In POST /api/auth/refresh handler, update return statement:
return {
  token: newToken,
  refreshToken: newRefreshToken,
  expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
};
```

---

### BE-002: Add Token Expiration Validation
**File**: `src/mocks/routes/auth.ts`
**Complexity**: Medium
**Effort**: 1 hour
**Dependencies**: BE-001
**Priority**: Medium
**Target Agent**: Backend

**Description**:
Implement token expiration validation in the mock server to simulate real-world token expiration behavior for testing the 401 interceptor.

**Acceptance Criteria**:
- [ ] Auth routes validate access token expiration
- [ ] Returns 401 when access token is expired
- [ ] Refresh token route validates refresh token expiration
- [ ] Returns 401 when refresh token is expired
- [ ] Helper function for token validation created

**Implementation Notes**:
- Create a helper function `isTokenExpired(expiresAt: string): boolean`
- Add token validation to all protected routes
- Simulate 15-minute expiration for access tokens
- Simulate 7-day expiration for refresh tokens

---

## Mobile Tasks (React Native)

### FE-001: Add Refresh State Properties to FetchHttpClient
**File**: `src/lib/httpClient.ts`
**Complexity**: Low
**Effort**: 30 minutes
**Dependencies**: None
**Priority**: Critical
**Target Agent**: Mobile

**Description**:
Add private properties to the `FetchHttpClient` class to manage the token refresh state and subscriber queue for concurrent request handling.

**Acceptance Criteria**:
- [ ] `private isRefreshing: boolean = false` property added
- [ ] `private refreshSubscribers: Array<(token: string) => void> = []` property added
- [ ] Type definitions updated
- [ ] No existing functionality broken

**Code Changes**:
```typescript
export class FetchHttpClient implements IHttpClient {
  // ... existing properties
  private isRefreshing: boolean = false;
  private refreshSubscribers: Array<(token: string) => void> = [];
  // ... rest of class
}
```

---

### FE-002: Implement Subscriber Management Methods
**File**: `src/lib/httpClient.ts`
**Complexity**: Low
**Effort**: 45 minutes
**Dependencies**: FE-001
**Priority**: Critical
**Target Agent**: Mobile

**Description**:
Add helper methods to manage the subscriber queue for concurrent requests waiting for token refresh.

**Acceptance Criteria**:
- [ ] `private addRefreshSubscriber(callback: (token: string) => void): void` method added
- [ ] `private onRefreshed(token: string): void` method added
- [ ] Methods properly manage the subscriber array
- [ ] Clear documentation via JSDoc comments
- [ ] No existing functionality broken

**Implementation**:
```typescript
private addRefreshSubscriber(callback: (token: string) => void): void {
  this.refreshSubscribers.push(callback);
}

private onRefreshed(token: string): void {
  this.refreshSubscribers.forEach(callback => callback(token));
  this.refreshSubscribers = [];
}
```

---

### FE-003: Implement 401 Error Interceptor
**File**: `src/lib/httpClient.ts`
**Complexity**: High
**Effort**: 2.5 hours
**Dependencies**: FE-002
**Priority**: Critical
**Target Agent**: Mobile

**Description**:
Implement the complete 401 error interceptor in the `FetchHttpClient` constructor that handles automatic token refresh, request retry, and logout on refresh failure.

**Acceptance Criteria**:
- [ ] Error interceptor registered in constructor
- [ ] Detects 401 status on responses
- [ ] Skips refresh for `/auth/refresh` endpoint (prevent infinite loop)
- [ ] Uses `_retry` flag to prevent infinite retry loops
- [ ] Queues concurrent requests when refresh is in progress
- [ ] Calls `AuthGateway.refreshToken()` to get new tokens
- [ ] Updates AsyncStorage with new tokens
- [ ] Updates HTTP client with new token
- [ ] Notifies all subscribers when refresh completes
- [ ] Retries original request with new token
- [ ] Clears tokens and redirects to `/auth` on refresh failure
- [ ] Shows toast message on session expiration
- [ ] Clears React Query cache on logout
- [ ] Handles network errors during refresh

**Implementation Details**:
- Import `AsyncStorage` from `@react-native-async-storage/async-storage`
- Define constants: `AUTH_TOKEN_KEY`, `REFRESH_TOKEN_KEY`
- Use dynamic imports to avoid circular dependencies (`getAuthGateway`, `router`, `showToast`, `queryClient`)
- Handle edge cases: no refresh token, refresh token expired, network failure

---

### FE-004: Create Token Expiration Helper
**File**: `src/lib/httpClient.ts` (or new `src/lib/tokenUtils.ts`)
**Complexity**: Low
**Effort**: 30 minutes
**Dependencies**: None
**Priority**: Low
**Target Agent**: Mobile

**Description**:
Create a utility function to check if a JWT token is expired based on its expiration date.

**Acceptance Criteria**:
- [ ] Function `isTokenExpired(expiresAt: string): boolean` created
- [ ] Handles ISO 8601 date strings
- [ ] Returns true if current time >= expiration time
- [ ] Handles invalid date strings gracefully
- [ ] Properly typed with TypeScript
- [ ] JSDoc documentation included

**Optional Enhancement**:
- Add `getTimeUntilExpiration(expiresAt: string): number` to return milliseconds until expiration

---

### FE-005: Update App Initialization for Token Persistence
**File**: `app/_layout.tsx`
**Complexity**: Medium
**Effort**: 1 hour
**Dependencies**: FE-003
**Priority**: High
**Target Agent**: Mobile

**Description**:
Ensure the app properly initializes the HTTP client with the stored auth token on app launch, and verify the initialization flow works with the new 401 interceptor.

**Acceptance Criteria**:
- [ ] `initializeAuth()` called on app start
- [ ] Stored token loaded into HTTP client before any requests
- [ ] Initialization happens in correct provider order
- [ ] Error handling for AsyncStorage read failures
- [ ] No race conditions with initial requests

**Verification**:
- [ ] Test app launch with existing valid token
- [ ] Test app launch with expired token (should trigger refresh or redirect)
- [ ] Test app launch with no token

---

## Testing Tasks

### T-001: Unit Tests for HTTP Client Interceptor
**File**: `src/lib/__tests__/httpClient.test.ts` (create if not exists)
**Complexity**: High
**Effort**: 2 hours
**Dependencies**: FE-003
**Priority**: High
**Target Agent**: Mobile

**Description**:
Create comprehensive unit tests for the 401 interceptor logic, covering all scenarios including successful refresh, failed refresh, and concurrent requests.

**Acceptance Criteria**:
- [ ] Test suite created with Jest/Vitest
- [ ] Mock `AsyncStorage` for token storage
- [ ] Mock `AuthGateway` for refresh token calls
- [ ] Test: Successful token refresh and request retry
- [ ] Test: Failed refresh redirects to login
- [ ] Test: No refresh token redirects to login
- [ ] Test: Concurrent requests share single refresh
- [ ] Test: Refresh endpoint doesn't trigger refresh loop
- [ ] Test: Non-401 errors are not intercepted
- [ ] Test: Tokens are properly updated after refresh
- [ ] Test: Query cache is cleared on logout
- [ ] Mock `router` and `showToast` for interaction testing
- [ ] All tests pass with 100% coverage for new code

**Test Cases**:
1. `should not intercept non-401 errors`
2. `should not intercept refresh endpoint 401`
3. `should refresh token on 401 and retry request`
4. `should queue concurrent requests during refresh`
5. `should redirect to login when no refresh token`
6. `should redirect to login when refresh fails`
7. `should update tokens in storage after successful refresh`
8. `should clear tokens on refresh failure`

---

### T-002: Integration Test for Token Refresh Flow
**File**: `e2e/auth-refresh.spec.ts` (or `src/integration/__tests__/authRefresh.test.ts`)
**Complexity**: High
**Effort**: 2.5 hours
**Dependencies**: T-001, FE-003
**Priority**: Medium
**Target Agent**: Mobile

**Description**:
Create an integration test that simulates a complete token refresh flow, from 401 response to successful retry and failed refresh scenarios.

**Acceptance Criteria**:
- [ ] Integration test suite created
- [ ] Mock server configured with token expiration
- [ ] Test: Login stores tokens
- [ ] Test: API request with valid token succeeds
- [ ] Test: API request with expired token triggers refresh
- [ ] Test: Original request retried successfully after refresh
- [ ] Test: Multiple concurrent requests handled correctly
- [ ] Test: Failed refresh logs out user
- [ ] Test: User redirected to login after session expiry
- [ ] Toast notifications verified
- [ ] AsyncStorage state verified after each scenario

**Test Scenarios**:
1. **Happy Path**: Login -> Make request with expired token -> Token refreshed -> Request succeeds
2. **Concurrent Requests**: Multiple requests with expired token -> Single refresh -> All succeed
3. **Refresh Failure**: Login -> Make request with expired token -> Refresh fails -> Logged out
4. **No Refresh Token**: Clear refresh token -> Make request -> Redirected to login

---

## Documentation Tasks

### DOC-001: Update README with Token Refresh Behavior
**File**: `README.md` or `docs/authentication.md`
**Complexity**: Low
**Effort**: 30 minutes
**Dependencies**: FE-003
**Priority**: Low
**Target Agent**: Mobile

**Description**:
Document the automatic token refresh behavior for developers working on the codebase.

**Acceptance Criteria**:
- [ ] Section on "Automatic Token Refresh" added
- [ ] Explanation of how 401 interceptor works
- [ ] Diagram of the token refresh flow
- [ ] Notes on concurrent request handling
- [ ] Instructions for testing token refresh
- [ ] Known limitations or considerations documented

---

## Dependency Graph

```
BE-001 ──────┐
             │
BE-002 ──────┤
             │
FE-001 ──────┼─── FE-002 ──── FE-003 ──── FE-005
             │                 │
FE-004 ──────┘                 │
                               │
                          T-001 ──── T-002
                               │
                          DOC-001
```

**Critical Path**: FE-001 -> FE-002 -> FE-003 -> T-001 -> T-002

---

## Parallel Execution Opportunities

**Wave 1** (can run in parallel immediately):
- BE-001, FE-001, FE-004, DOC-001 prep

**Wave 2** (after BE-001):
- BE-002

**Wave 3** (after FE-001):
- FE-002

**Wave 4** (after FE-002):
- FE-003

**Wave 5** (after FE-003):
- FE-005, T-001, DOC-001

**Wave 6** (after T-001):
- T-002

---

## Sprint Recommendations

### Sprint 1 (Foundation) - 2 days
**Backend Agent**:
- BE-001: Enhance Auth Refresh Route Response (30 min)
- BE-002: Add Token Expiration Validation (1 hour)

**Mobile Agent**:
- FE-001: Add Refresh State Properties (30 min)
- FE-002: Implement Subscriber Management (45 min)
- FE-004: Create Token Expiration Helper (30 min)

**Deliverable**: Backend ready to test token expiration, client infrastructure ready

### Sprint 2 (Core Implementation) - 1 day
**Mobile Agent**:
- FE-003: Implement 401 Error Interceptor (2.5 hours)
- FE-005: Update App Initialization (1 hour)

**Deliverable**: Working automatic token refresh in development

### Sprint 3 (Testing & Polish) - 2 days
**Mobile Agent**:
- T-001: Unit Tests (2 hours)
- T-002: Integration Tests (2.5 hours)
- DOC-001: Documentation (30 min)

**Deliverable**: Production-ready token refresh with tests

---

## Risk Assessment

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Circular dependency between httpClient and AuthGateway | Medium | High | Use dynamic imports (`await import()`) |
| Race condition with multiple 401s | Medium | Medium | Implement subscriber queue pattern |
| Token refresh during app initialization | Low | Medium | Ensure `initializeAuth()` completes before requests |
| AsyncStorage failures | Low | Low | Add try-catch with fallback to logout |
| Mock server behavior differs from real API | Medium | Medium | Document mock limitations clearly |

---

## Quality Checklist

Before marking this feature complete, verify:

- [ ] All tasks have been completed
- [ ] Unit tests for 401 interceptor pass
- [ ] Integration tests for token refresh flow pass
- [ ] Manual testing confirms:
  - [ ] Expired token is refreshed automatically
  - [ ] Original request is retried successfully
  - [ ] Failed refresh redirects to login
  - [ ] Toast message shows on session expiry
  - [ ] Concurrent requests are handled correctly
- [ ] No console errors in production build
- [ ] TypeScript compilation succeeds
- [ ] Code follows existing patterns and conventions
- [ ] JSDoc comments added to new methods
- [ ] Documentation updated

---

## File Changes Summary

### Modified Files
1. `src/lib/httpClient.ts` - Core interceptor implementation
2. `src/mocks/routes/auth.ts` - Enhanced refresh response and expiration
3. `app/_layout.tsx` - Verify initialization (may need no changes)

### New Files
1. `src/lib/__tests__/httpClient.test.ts` - Unit tests
2. `src/integration/__tests__/authRefresh.test.ts` - Integration tests

### Documentation Updates
1. `README.md` or `docs/authentication.md` - Token refresh documentation

---

## Notes for Developers

### Key Design Decisions

1. **Dynamic Imports**: Using `await import()` to avoid circular dependencies between `httpClient` and gateways.

2. **Subscriber Pattern**: Concurrent requests during refresh are queued and notified when refresh completes, avoiding duplicate refresh calls.

3. **Retry Flag**: The `_retry` property prevents infinite retry loops if refresh fails.

4. **Refresh Endpoint Exclusion**: The `/auth/refresh` endpoint is excluded from 401 handling to prevent infinite loops.

5. **Full Logout on Refresh Failure**: If refresh fails, we clear everything (tokens, cache) and redirect to login for security.

### Testing Strategy

1. **Unit Tests**: Focus on the interceptor logic in isolation with mocks.

2. **Integration Tests**: Test the full flow with mock server simulating token expiration.

3. **Manual Testing**: Use the mock server's token expiration feature to verify real-world behavior.

### Debugging Tips

1. Enable `console.log` for token refresh events during development.
2. Use React DevTools to inspect the HTTP client state.
3. Check AsyncStorage contents using Expo DevTools.
4. Use the mock server to simulate different token states.

---

**Version**: 1.0
**Date**: 2026-05-10
**Created By**: Task Breakdown Agent
**Status**: Ready for Implementation
**TDD Reference**: `.claude/design/login-flow-technical-design.md`
