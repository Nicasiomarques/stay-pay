# TDD: Login Flow - Technical Design

## Overview

This technical design document outlines the architecture for the StayGo Hotel Booking App's authentication and login flow. The system implements JWT-based authentication with refresh token rotation, session persistence via AsyncStorage, and intelligent post-login routing based on onboarding completion status.

### Architecture Approach

The authentication system follows a **Clean Architecture** pattern with clear separation of concerns:

- **Gateway Layer**: AuthGateway handles all API communication
- **State Management**: React Query for caching, AsyncStorage for persistence
- **Presentation Layer**: Auth and Register screens with form validation
- **Protection Layer**: AuthGuard components for route protection

The existing implementation is largely complete. This document focuses on enhancements, particularly the **401 interceptor for automatic token refresh**, which is the primary missing piece.

---

## System Architecture

### Component Hierarchy

```
App Entry Point (app/_layout.tsx)
├── GestureHandlerRootView
├── QueryClientProvider
│   └── queryClient (global cache)
├── OnboardingProvider
└── BookingProvider

Authentication Screens
├── AuthScreen (app/auth.tsx)
│   ├── Input (Email)
│   ├── Input (Password with toggle visibility)
│   ├── Button (Login)
│   ├── Social Login Buttons (Google/Apple - placeholders)
│   └── Links (Forgot Password, Register)
├── RegisterScreen (app/register.tsx)
│   ├── Input (Name, Email, Password, Confirm Password)
│   ├── Checkbox (Terms & Conditions)
│   └── Button (Register)
└── AuthGuardScreen (src/components/ui/AuthGuardScreen.tsx)
    ├── Animated Lock Icon
    ├── Title & Message
    └── Login Button

Authentication Flow Components
├── AuthGateway (src/repositories/AuthGateway.ts)
├── useAuth hooks (src/hooks/queries/useAuth.ts)
│   ├── useLogin
│   ├── useRegister
│   ├── useLogout
│   ├── useRefreshToken
│   ├── useForgotPassword
│   └── useResetPassword
└── HttpClient (src/lib/httpClient.ts)
    ├── Request Interceptor
    ├── Response Interceptor
    └── Error Interceptor (TODO: Add 401 refresh logic)
```

### Data Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                         Login Flow                               │
└─────────────────────────────────────────────────────────────────┘

User Input
    │
    ▼
AuthScreen (validation)
    │
    ▼
useLogin Mutation
    │
    ▼
AuthGateway.login(credentials)
    │
    ▼
HTTP Client POST /auth/login
    │
    ▼
[Success Response: { user, token, refreshToken }]
    │
    ├─► Store token in HTTP Client (dependencies.httpClient.setAuthToken)
    ├─► Cache user in React Query (queryKeys.auth.user())
    ├─► Persist tokens in AsyncStorage (@staygo:auth_token, @staygo:refresh_token)
    └─► Show toast "Bem-vindo de volta!"
    │
    ▼
Check Onboarding Preferences (AsyncStorage: @staygo:onboarding_preferences)
    │
    ├─► completedAt exists → Router.replace('/(tabs)')
    └─► completedAt null → Router.replace('/onboarding')

┌─────────────────────────────────────────────────────────────────┐
│                 Automatic Token Refresh Flow                     │
└─────────────────────────────────────────────────────────────────┘

[Any Authenticated Request]
    │
    ▼
HTTP Client Request (with Bearer token)
    │
    ▼
[Response: 401 Unauthorized]
    │
    ▼
Error Interceptor (TODO: IMPLEMENT)
    │
    ├─► Check if refresh token exists
    │   ├─► No → Clear tokens, redirect to /auth
    │   └─► Yes → Call AuthGateway.refreshToken()
    │       │
    │       ├─► Success
    │       │   ├─► Update HTTP client with new token
    │       │   ├─► Update AsyncStorage
    │       │   └─► Retry original request
    │       │
    │       └─► Failed
    │           ├─► Clear all tokens
    │           ├─► Redirect to /auth
    │           └─► Show toast "Sessão expirada. Faça login novamente"
```

---

## API Contract

### Existing Endpoints

The following endpoints are already defined in `AuthGateway` and mocked in MirageJS. All requests/responses follow these contracts:

#### POST /api/auth/login
```typescript
interface LoginRequestDTO {
  email: string;
  password: string;
}

interface LoginResponseDTO {
  user: UserDTO;
  token: string;           // JWT access token (expires in 15 min)
  refreshToken: string;    // Refresh token (expires in 7 days)
  message: string;
}
```

#### POST /api/auth/register
```typescript
interface RegisterRequestDTO {
  name: string;
  email: string;
  password: string;
  phone: string;
}

interface RegisterResponseDTO {
  user: UserDTO;
  token: string;
  refreshToken: string;
  message: string;
}
```

#### POST /api/auth/logout
```typescript
interface LogoutResponseDTO {
  message: string;
}
```

#### POST /api/auth/refresh
```typescript
interface RefreshTokenRequestDTO {
  refreshToken: string;
}

interface RefreshTokenResponseDTO {
  token: string;
  refreshToken: string;
  expiresAt: string;
}
```

#### POST /api/auth/forgot-password
```typescript
interface ForgotPasswordRequestDTO {
  email: string;
}

interface ForgotPasswordResponseDTO {
  message: string;
  resetToken: string;
}
```

#### POST /api/auth/reset-password
```typescript
interface ResetPasswordRequestDTO {
  resetToken: string;
  newPassword: string;
}

interface ResetPasswordResponseDTO {
  message: string;
}
```

### Data Models

```typescript
// Domain Models (src/mappers/userMapper.ts)
interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string | null;
  createdAt: string;
  preferences: {
    language: string;
    currency: string;
    notifications: boolean;
  };
}

interface AuthState {
  user: User;
  token: string;
  refreshToken: string;
}

// Onboarding Preferences (AsyncStorage: @staygo:onboarding_preferences)
interface OnboardingPreferences {
  phoneNumber: string;
  phoneCountryCode: string;
  travelStyle: TravelStyle | null;
  budgetRange: BudgetRange | null;
  priorityAmenities: Amenity[];
  completedAt: string | null;  // null = not completed
}
```

---

## State Management

### React Query Keys

Authentication state is managed through React Query with the following keys:

```typescript
// src/config/queryClient.ts
export const queryKeys = {
  auth: {
    all: ['auth'] as const,
    user: () => [...queryKeys.auth.all, 'user'] as const,
  },
  // ...
};
```

### AsyncStorage Keys

Persistent storage uses the following keys:

| Key | Value | Purpose |
|-----|-------|---------|
| `@staygo:auth_token` | JWT access token | Authentication of API requests |
| `@staygo:refresh_token` | Refresh token | Token renewal when access expires |
| `@staygo:onboarding_preferences` | JSON string | Onboarding completion status |

### HTTP Client Token Management

The HTTP client maintains the current auth token in memory:

```typescript
// src/lib/httpClient.ts
export interface IHttpClient {
  setAuthToken(token: string | null): void;
  // ... other methods
}
```

When `setAuthToken` is called:
- The token is stored in the client instance
- All subsequent requests include `Authorization: Bearer {token}` header
- The header is automatically added by the `buildHeaders` method

---

## Implementation Strategy

### Phase 1: Enhance HTTP Client with Token Refresh Interceptor (PRIORITY)

**Goal**: Implement automatic token refresh on 401 errors.

**File**: `src/lib/httpClient.ts`

**Implementation**:

```typescript
// Add to FetchHttpClient class
private isRefreshing: boolean = false;
private refreshSubscribers: Array<(token: string) => void> = [];

// Add this method to FetchHttpClient
private addRefreshSubscriber(callback: (token: string) => void): void {
  this.refreshSubscribers.push(callback);
}

private onRefreshed(token: string): void {
  this.refreshSubscribers.forEach(callback => callback(token));
  this.refreshSubscribers = [];
}

// Update the error interceptor in the constructor
constructor(baseURL?: string) {
  // ... existing initialization

  // Add error interceptor for 401 handling
  this.addErrorInterceptor(async (error: HttpError) => {
    const originalRequest = error as any;

    // If error is 401 and not a refresh request
    if (error.status === 401 && !originalRequest._retry) {
      if (this.isRefreshing) {
        // Wait for the refresh to complete
        return new Promise((resolve) => {
          this.addRefreshSubscriber((token: string) => {
            originalRequest._retry = true;
            resolve(this.request(originalRequest.url, originalRequest));
          });
        });
      }

      originalRequest._retry = true;
      this.isRefreshing = true;

      try {
        // Get refresh token from storage
        const refreshToken = await AsyncStorage.getItem(REFRESH_TOKEN_KEY);
        
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        // Call refresh endpoint
        const { getAuthGateway } = await import('@/config/dependencies');
        const { token, refreshToken: newRefreshToken } = await getAuthGateway().refreshToken(refreshToken);

        // Update tokens
        await AsyncStorage.setItem(AUTH_TOKEN_KEY, token);
        await AsyncStorage.setItem(REFRESH_TOKEN_KEY, newRefreshToken);
        this.setAuthToken(token);

        // Notify subscribers
        this.onRefreshed(token);
        this.isRefreshing = false;

        // Retry original request
        return this.request(originalRequest.url, originalRequest);
      } catch (refreshError) {
        this.isRefreshing = false;

        // Clear tokens and redirect to login
        await AsyncStorage.multiRemove([AUTH_TOKEN_KEY, REFRESH_TOKEN_KEY]);
        this.setAuthToken(null);

        // Import router and redirect
        const { router } = await import('expo-router');
        router.replace('/auth');

        // Show toast
        const { showToast } = await import('@/utils');
        showToast.error('Sessão expirada. Faça login novamente');

        throw error;
      }
    }

    throw error;
  });
}
```

**Testing Considerations**:
- Test with expired access token
- Test with expired refresh token (should logout)
- Test concurrent requests when token expires
- Test network failure during refresh

### Phase 2: Enhance Auth Screens (COMPLETE - Already Implemented)

The following features are already implemented in the existing codebase:

**File**: `app/auth.tsx`
- [x] Email and password inputs
- [x] Real-time validation
- [x] Password visibility toggle
- [x] Loading states
- [x] Haptic feedback
- [x] Toast notifications
- [x] Post-login routing based on onboarding status
- [x] Mock login for development

**File**: `app/register.tsx`
- [x] Name, email, password, confirm password inputs
- [x] Terms & conditions checkbox
- [x] Validation
- [x] Haptic feedback
- [x] Navigation to onboarding after success

### Phase 3: Route Protection (COMPLETE - Already Implemented)

**File**: `src/components/ui/AuthGuardScreen.tsx`

Components available:
- [x] `AuthGuardScreen` - Full screen protection
- [x] `AuthRequired` - Inline protection component
- [x] `useAuthCheck` - Hook for checking auth status
- [x] `AuthLoadingScreen` - Loading state during auth check

**Usage Example**:
```typescript
import { useAuthCheck, AuthLoadingScreen } from '@/components/ui/AuthGuardScreen';

function ProtectedScreen() {
  const isAuthenticated = useAuthCheck();

  if (isAuthenticated === null) {
    return <AuthLoadingScreen />;
  }

  if (!isAuthenticated) {
    return <AuthGuardScreen />;
  }

  return <YourContent />;
}
```

### Phase 4: Password Recovery Flow (TODO - Future Enhancement)

The PRD specifies this as a placeholder. Future implementation would require:

**New Screens**:
1. `app/forgot-password.tsx` - Email input screen
2. `app/reset-password.tsx` - New password input with token validation

**New Components**:
- `PasswordStrengthIndicator` - Visual password strength meter
- `OTPInput` - For verification codes (if implemented)

**Implementation Steps**:
1. Create forgot password screen with email input
2. Call `useForgotPassword` hook
3. Navigate to reset password screen with token
4. Create reset password screen with new password and confirm
5. Call `useResetPassword` hook
6. Redirect to login after success

### Phase 5: Social Login (TODO - Future Enhancement)

The PRD specifies Google and Apple login as placeholders. Future implementation would require:

**Dependencies**:
- `@react-native-google-signin/google-signin`
- `@invertase/react-native-apple-authentication`

**Implementation**:
1. Configure Google Sign-In
2. Configure Apple Sign-In
3. Create social login methods in AuthGateway
4. Add social login buttons to AuthScreen
5. Handle OAuth tokens and convert to JWT
6. Update onboarding flow for social users

---

## Database Schema (MirageJS)

The mock database is already configured in `src/mocks/models.ts`:

```javascript
export const models = {
  user: Model.extend<Partial<Types.User>>({}),
  authToken: Model.extend({
    user: belongsTo(),
  }),
  // ... other models
};
```

### Auth Token Model

```typescript
interface AuthToken {
  token: string;        // JWT access token
  refreshToken: string; // Refresh token
  userId: string;       // Reference to user
  expiresAt: string;    // ISO date string
}
```

### User Model

```typescript
interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;     // In real app, this would be hashed
  avatar: string | null;
  createdAt: string;
  preferences: {
    language: string;
    currency: string;
    notifications: boolean;
  };
}
```

---

## Security Considerations

### Token Storage

**Current Implementation**: AsyncStorage (plain text)

**Considerations**:
- AsyncStorage is not encrypted by default
- On rooted/jailbroken devices, AsyncStorage can be accessed
- For production, consider using encrypted storage

**Recommendation** (for production):
```typescript
import { SecureStorage } from '@azure/core-async-storage';
// OR
import { useSecureStore } from 'expo-secure-store';
```

**Implementation**:
```typescript
// Replace AsyncStorage with SecureStore for tokens
import * as SecureStore from 'expo-secure-store';

const AUTH_TOKEN_KEY = 'auth_token';
const REFRESH_TOKEN_KEY = 'refresh_token';

// Save
await SecureStore.setItemAsync(AUTH_TOKEN_KEY, token);

// Get
const token = await SecureStore.getItemAsync(AUTH_TOKEN_KEY);

// Delete
await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY);
```

### Token Expiration

| Token | Expiration | Usage |
|-------|-----------|-------|
| Access Token | 15 minutes | API authentication |
| Refresh Token | 7 days | Token renewal |

**Rotation Strategy**:
- Access tokens are short-lived for security
- Refresh tokens are rotated on each use
- Old refresh tokens are invalidated after use

### Password Security

**Current Mock**: Passwords stored in plain text

**Real Backend Requirements**:
- Passwords must be hashed (bcrypt, argon2)
- Never log passwords in console
- Never include passwords in API responses

### HTTPS Enforcement

**Current**: HTTP for local development

**Production**:
- All API calls must use HTTPS
- Certificate pinning recommended for mobile apps
- API versioning prevents breaking changes

### Sensitive Data in Logs

**Rule**: Never log sensitive data

```typescript
// ❌ BAD
console.log('Login attempt:', { email, password });

// ✅ GOOD
console.log('Login attempt for:', email);
```

### Session Management

**Current**: Token-based with refresh

**Best Practices**:
- Implement token revocation on logout
- Implement device management (list of active sessions)
- Implement "logout from all devices" feature
- Monitor for suspicious activity (multiple IPs, rapid requests)

---

## Error Handling Strategy

### Error Types

| Error Type | HTTP Status | User Message | Action |
|------------|-------------|--------------|--------|
| Validation Error | 400 | "Dados inválidos" | Show field errors |
| Invalid Credentials | 401 | "Email ou senha incorretos" | Show toast, focus email field |
| User Exists | 409 | "Email já está registrado" | Show toast, suggest login |
| Network Error | 0/Network | "Sem conexão. Verifique sua internet" | Show toast, retry option |
| Server Error | 500+ | "Erro no servidor. Tente novamente" | Show toast |
| Token Expired | 401 | "Sessão expirada. Faça login novamente" | Auto-refresh or redirect |
| Session Revoked | 401 | "Sessão encerrada" | Redirect to login |

### Error Flow

```
User Action
    │
    ▼
Gateway Method
    │
    ▼
HTTP Request
    │
    ├─► Success
    │   └─► Update UI with data
    │
    └─► Error
        │
        ├─► Network Error
        │   └─► Show toast: "Sem conexão. Verifique sua internet"
        │
        ├─► 401 Unauthorized
        │   └─► Attempt token refresh OR redirect to login
        │
        ├─► 409 Conflict (User exists)
        │   └─► Show toast: "Email já está cadastrado"
        │
        └─► Other errors
            └─► Show toast: "Erro inesperado. Tente novamente"
```

### Toast Messages (src/utils/index.ts)

The app uses `react-native-toast-message` for notifications:

```typescript
export const showToast = {
  success: (message: string) => {
    Toast.show({ type: 'success', text1: message });
  },
  error: (message: string) => {
    Toast.show({ type: 'error', text1: message });
  },
  info: (message: string) => {
    Toast.show({ type: 'info', text1: message });
  },
};
```

---

## Testing Strategy

### Unit Tests

**AuthGateway Tests** (`src/repositories/__tests__/AuthGateway.test.ts`):
- [ ] Login with valid credentials
- [ ] Login with invalid credentials
- [ ] Register with new user
- [ ] Register with existing email
- [ ] Logout clears tokens
- [ ] Refresh token returns new tokens
- [ ] Forgot password sends email
- [ ] Reset password with valid token

**useAuth Hooks Tests** (`src/hooks/queries/__tests__/useAuth.test.ts`):
- [ ] useLogin stores token on success
- [ ] useLogin shows error toast on failure
- [ ] useRegister stores token on success
- [ ] useLogout clears all tokens
- [ ] useRefreshToken updates tokens

**HTTP Client Tests** (`src/lib/__tests__/httpClient.test.ts`):
- [ ] Adds Authorization header to requests
- [ ] Removes header when token is null
- [ ] Intercepts 401 and refreshes token
- [ ] Redirects to login when refresh fails
- [ ] Handles concurrent refresh requests

### Integration Tests

**Login Flow Tests**:
- [ ] Complete login from screen to home
- [ ] Login redirects to onboarding if not completed
- [ ] Login redirects to home if onboarding completed
- [ ] Invalid login shows error and stays on screen
- [ ] Network error shows appropriate message

**Token Refresh Tests**:
- [ ] Expired token triggers refresh
- [ ] Successful refresh retries original request
- [ ] Failed refresh logs out user
- [ ] Multiple concurrent requests share single refresh

**Route Protection Tests**:
- [ ] Protected route redirects to auth when not logged in
- [ ] Protected route loads when logged in
- [ ] AuthLoadingScreen shows during check
- [ ] AuthGuardScreen displays correctly

### E2E Tests (Detox)

**Critical Flows**:
- [ ] Login with valid credentials
- [ ] Register new account
- [ ] Logout
- [ ] Token expiration and refresh
- [ ] Password recovery (when implemented)

---

## Performance Considerations

### Caching Strategy

**React Query Cache**:
- User data cached in `queryKeys.auth.user()`
- Cache time: 10 minutes (configurable)
- Stale time: 5 minutes (configurable)

**Token Storage**:
- AsyncStorage read on app launch (async, non-blocking)
- Tokens kept in memory (HTTP Client)
- No additional storage reads after initialization

### Optimizations

1. **Debounce Validation**: Email validation debounced to 300ms
2. **Optimistic UI**: Login button shows loading immediately
3. **Lazy Loading**: Onboarding preferences read only after successful login
4. **Minimal Re-renders**: Form state isolated from auth state

### Metrics Targets

| Metric | Target |
|--------|--------|
| Login API Response | < 500ms |
| Token Refresh | < 300ms |
| AsyncStorage Read | < 50ms |
| AsyncStorage Write | < 50ms |
| Screen Transition | < 200ms |
| Validation Latency | < 50ms |

---

## Integration with Existing Code

### BookingContext Integration

**Current State**: No direct dependency

**Future Integration** (when booking requires auth):
```typescript
// In booking-related screens
import { useAuthCheck } from '@/components/ui/AuthGuardScreen';

function BookingScreen() {
  const isAuthenticated = useAuthCheck();

  if (!isAuthenticated) {
    return <AuthGuardScreen 
      title="Faça login para reservar"
      message="Você precisa estar autenticado para fazer reservas"
    />;
  }

  // Booking UI
}
```

### OnboardingContext Integration

**Current State**: Used for post-login routing

**Flow**:
```typescript
// In AuthScreen (existing implementation)
onSuccess: async () => {
  const preferencesJson = await AsyncStorage.getItem(ONBOARDING_PREFERENCES_KEY);
  const hasPreferences = preferencesJson 
    ? JSON.parse(preferencesJson).completedAt !== null 
    : false;
  
  router.replace(hasPreferences ? '/(tabs)' : '/onboarding');
}
```

### React Query Integration

**User Data Cache**:
```typescript
// On successful login
queryClient.setQueryData(queryKeys.auth.user(), data.user);

// Access cached user data
function UserProfileScreen() {
  const { data: user } = useQuery({
    queryKey: queryKeys.auth.user(),
    queryFn: () => ({ ... }), // Optional: fetch fresh data
    staleTime: Infinity, // Use cached data
  });
  
  // ...
}
```

---

## Migration Path

### Breaking Changes: None

The implementation is additive and does not introduce breaking changes.

### Upgrades Required

1. **HTTP Client Enhancement**: Add 401 interceptor (Phase 1)
2. **Password Recovery**: New screens and components (Phase 4)
3. **Social Login**: Third-party integrations (Phase 5)

### Backward Compatibility

- Existing login flow continues to work
- Existing token storage mechanism unchanged
- Existing mock routes continue to function
- React Query cache structure preserved

---

## File Structure

```
├── app/
│   ├── _layout.tsx              # Root layout with initializeAuth
│   ├── auth.tsx                 # Login screen (EXISTING)
│   ├── register.tsx             # Register screen (EXISTING)
│   ├── forgot-password.tsx      # TODO: Password recovery
│   └── reset-password.tsx       # TODO: Password reset
│
├── src/
│   ├── components/
│   │   └── ui/
│   │       ├── AuthGuardScreen.tsx    # Route protection (EXISTING)
│   │       ├── AuthRequired.tsx       # Inline auth check (EXISTING)
│   │       ├── Button.tsx             # UI component (EXISTING)
│   │       └── Input.tsx              # UI component (EXISTING)
│   │
│   ├── contexts/
│   │   ├── OnboardingContext.tsx      # Onboarding state (EXISTING)
│   │   └── BookingContext.tsx         # Booking state (EXISTING)
│   │
│   ├── hooks/
│   │   └── queries/
│   │       └── useAuth.ts             # Auth hooks (EXISTING)
│   │
│   ├── repositories/
│   │   └── AuthGateway.ts             # API gateway (EXISTING)
│   │
│   ├── lib/
│   │   └── httpClient.ts              # HTTP client (ENHANCE NEEDED)
│   │
│   ├── mappers/
│   │   └── userMapper.ts              # Data mappers (EXISTING)
│   │
│   ├── mocks/
│   │   ├── routes/
│   │   │   └── auth.ts                # Mock routes (EXISTING)
│   │   ├── models.ts                  # Data models (EXISTING)
│   │   └── server.ts                  # Mock server (EXISTING)
│   │
│   ├── types/
│   │   └── dto/
│   │       └── auth.dto.ts            # DTO types (EXISTING)
│   │
│   └── utils/
│       └── haptics.ts                 # Haptic feedback (EXISTING)
```

---

## Recommendations

### Immediate Actions (Sprint 1)

1. **Implement 401 Interceptor**: Add automatic token refresh to `httpClient.ts`
2. **Add E2E Tests**: Create Detox tests for login flow
3. **Security Audit**: Review token storage and implement SecureStore for production
4. **Error Boundary**: Add error boundary around auth screens

### Short-term Enhancements (Sprint 2)

1. **Password Recovery**: Implement forgot/reset password flow
2. **Biometric Login**: Add Face ID / Touch ID option
3. **Remember Me**: Extended session option
4. **Session Timeout**: Auto-logout after inactivity

### Long-term Enhancements (Sprint 3+)

1. **Social Login**: Implement Google and Apple authentication
2. **2FA**: Two-factor authentication
3. **Device Management**: List and revoke active sessions
4. **Email Verification**: Require email confirmation for new accounts

---

## Appendix: Code Snippets

### Complete 401 Interceptor Implementation

```typescript
// src/lib/httpClient.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

const AUTH_TOKEN_KEY = '@staygo:auth_token';
const REFRESH_TOKEN_KEY = '@staygo:refresh_token';

export class FetchHttpClient implements IHttpClient {
  // ... existing properties

  private isRefreshing: boolean = false;
  private refreshSubscribers: Array<(token: string) => void> = [];

  // ... existing methods

  private subscribeToRefresh(callback: (token: string) => void): void {
    this.refreshSubscribers.push(callback);
  }

  private notifyRefreshed(token: string): void {
    this.refreshSubscribers.forEach(callback => callback(token));
    this.refreshSubscribers = [];
  }

  // Update constructor to add error interceptor
  constructor(baseURL?: string) {
    // ... existing initialization

    this.addErrorInterceptor(async (error: HttpError) => {
      const originalRequest = error as any;

      // Handle 401 errors (except for refresh endpoint itself)
      if (
        error.status === 401 &&
        !originalRequest._retry &&
        !originalRequest.url?.includes('/auth/refresh')
      ) {
        if (this.isRefreshing) {
          // Queue request and wait for refresh to complete
          return new Promise((resolve) => {
            this.subscribeToRefresh((token: string) => {
              originalRequest._retry = true;
              resolve(this.request(originalRequest.url, originalRequest));
            });
          });
        }

        originalRequest._retry = true;
        this.isRefreshing = true;

        try {
          // Get refresh token
          const refreshToken = await AsyncStorage.getItem(REFRESH_TOKEN_KEY);

          if (!refreshToken) {
            throw new Error('No refresh token');
          }

          // Dynamically import to avoid circular dependency
          const { getAuthGateway } = await import('@/config/dependencies');
          const { 
            token: newToken, 
            refreshToken: newRefreshToken 
          } = await getAuthGateway().refreshToken(refreshToken);

          // Update storage and client
          await AsyncStorage.setItem(AUTH_TOKEN_KEY, newToken);
          await AsyncStorage.setItem(REFRESH_TOKEN_KEY, newRefreshToken);
          this.setAuthToken(newToken);

          // Notify waiting requests
          this.notifyRefreshed(newToken);
          this.isRefreshing = false;

          // Retry original request
          return this.request(originalRequest.url, originalRequest);

        } catch (refreshError) {
          this.isRefreshing = false;

          // Clear auth state
          await AsyncStorage.multiRemove([AUTH_TOKEN_KEY, REFRESH_TOKEN_KEY]);
          this.setAuthToken(null);

          // Clear React Query cache
          const { queryClient } = await import('@/config/queryClient');
          queryClient.clear();

          // Redirect to auth
          const { router } = await import('expo-router');
          router.replace('/auth');

          // Show error
          const { showToast } = await import('@/utils');
          showToast.error('Sessão expirada. Faça login novamente');

          throw error;
        }
      }

      throw error;
    });
  }
}
```

### Enhanced useAuthCheck with Refresh Handling

```typescript
// src/components/ui/AuthGuardScreen.tsx
import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/config/queryClient';
import { getStoredRefreshToken, useRefreshToken } from '@/hooks/queries';

export function useAuthCheck() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const queryClient = useQueryClient();
  const refreshMutation = useRefreshToken();

  useEffect(() => {
    let mounted = true;

    const checkAuth = async () => {
      try {
        const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);

        if (!token) {
          if (mounted) {
            setIsAuthenticated(false);
            setIsLoading(false);
          }
          return;
        }

        // Try to refresh token to ensure it's still valid
        const refreshToken = await getStoredRefreshToken();
        
        if (refreshToken) {
          try {
            const { token: newToken } = await refreshMutation.mutateAsync(refreshToken);
            // Update cache with refreshed user data
            // This would require a /me endpoint
            if (mounted) {
              setIsAuthenticated(true);
              setIsLoading(false);
            }
          } catch (refreshError) {
            // Refresh failed - token is invalid
            if (mounted) {
              setIsAuthenticated(false);
              setIsLoading(false);
            }
          }
        } else {
          // No refresh token - treat as not authenticated
          if (mounted) {
            setIsAuthenticated(false);
            setIsLoading(false);
          }
        }
      } catch (error) {
        console.error('Auth check error:', error);
        if (mounted) {
          setIsAuthenticated(false);
          setIsLoading(false);
        }
      }
    };

    checkAuth();

    return () => {
      mounted = false;
    };
  }, [refreshMutation]);

  return { isAuthenticated, isLoading };
}
```

---

**Version**: 1.0
**Date**: 2026-05-10
**Author**: Architect Agent
**Status**: Final
**Approved By**: [Pending]
