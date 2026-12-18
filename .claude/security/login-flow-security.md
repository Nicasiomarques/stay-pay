# Security Review: Login/Authentication Flow

## Review Metadata
- Date: 2026-05-10
- Reviewer: Security Agent
- Feature: Authentication and Login Flow
- Scope: Auth Gateway, HTTP Client, Auth Hooks, Mock Routes, Token Management

## Executive Summary

**Overall Risk Level**: 🟡 Medium-High
**Findings**: 7 total (0 Critical, 2 High, 4 Medium, 1 Low)
**Recommendation**: Address High findings before production deployment

The authentication implementation demonstrates good practices in token refresh logic and error handling. However, there are several security concerns that must be addressed, particularly around token storage, dependency vulnerabilities, and lack of input sanitization.

---

## Detailed Findings

### SEC-001: Authentication tokens stored in AsyncStorage (HIGH)
**Category**: Insecure Data Storage
**CWE**: CWE-922 (Insecure Storage of Sensitive Information)
**CVSS**: 7.5 (High)

**Description**:
Authentication tokens (access and refresh tokens) are stored using AsyncStorage, which is not encrypted and can be accessed on rooted/jailbroken devices or through device backups. Sensitive authentication tokens should be stored in a secure, encrypted storage mechanism.

**Location**:
- `/src/hooks/queries/useAuth.ts` lines 23-24, 48-49, 85-86, 119, 149-150, 209, 223
- `/src/lib/httpClient.ts` lines 155-156, 174, 190-191, 252
- `/src/components/ui/AuthGuardScreen.tsx` line 16, 31
- `/src/components/ui/AuthRequired.tsx` line 23, 91

**Impact**:
- Tokens can be extracted from device backups
- Tokens accessible on rooted/jailbroken devices
- Potential for session hijacking if device is compromised
- Non-compliance with mobile security best practices

**Evidence**:
```typescript
// Current code - insecure storage
const AUTH_TOKEN_KEY = "@staygo:auth_token";
const REFRESH_TOKEN_KEY = "@staygo:refresh_token";

await AsyncStorage.setItem(AUTH_TOKEN_KEY, data.token);
await AsyncStorage.setItem(REFRESH_TOKEN_KEY, data.refreshToken);
```

**Remediation**:
```typescript
// Fixed code - use Expo SecureStore
import * as SecureStore from 'expo-secure-store';

const AUTH_TOKEN_KEY = "staygo_auth_token";
const REFRESH_TOKEN_KEY = "staygo_refresh_token";

async function storeTokens(token: string, refreshToken: string) {
  await SecureStore.setItemAsync(AUTH_TOKEN_KEY, token, {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
  await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken, {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

async function getAuthToken(): Promise<string | null> {
  return await SecureStore.getItemAsync(AUTH_TOKEN_KEY);
}

async function clearTokens(): Promise<void> {
  await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY);
  await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
}
```

**Priority**: 🔴 P0 - Fix before production

---

### SEC-002: Known high-severity vulnerabilities in dependencies (HIGH)
**Category**: Vulnerable Dependencies
**CWE**: CWE-1104 (Use of Unmaintained Third-Party Components)
**CVSS**: 7.5 (High)

**Description**:
The project has 9 known vulnerabilities (4 moderate, 5 high) in its dependency tree, including a high-severity vulnerability in node-fetch that allows forwarding secure headers to untrusted sites.

**Location**:
- `package.json` dependencies

**Impact**:
- Potential for security exploits through vulnerable dependencies
- Data leakage through node-fetch vulnerability (GHSA-r683-j2x4-v87g)
- XSS vulnerability in PostCSS (GHSA-qx2v-qp2m-jg93)

**Evidence**:
```
node-fetch  <2.6.7
Severity: high
node-fetch forwards secure headers to untrusted sites - GHSA-r683-j2x4-v87g

postcss  <8.5.10
Severity: moderate
PostCSS has XSS via Unescaped </style> in its CSS Stringify Output - GHSA-qx2v-qp2m-jg93

9 vulnerabilities (4 moderate, 5 high)
```

**Remediation**:
```bash
# Update packages to fix vulnerabilities
npm update @react-native-async-storage/async-storage
npm update @react-native-community/slider
npm update @tanstack/react-query
npm update expo
npm update react-native-reanimated
npm update react-native-gesture-handler
npm update react-native-screens
npm update react-native-safe-area-context
npm update react-native-svg
npm update react-native

# Run audit fix for remaining issues
npm audit fix
```

Note: Some fixes may require breaking changes. Review compatibility before updating.

**Priority**: 🔴 P0 - Fix before production

---

### SEC-003: Weak password policy (MEDIUM)
**Category**: Weak Authentication
**CWE**: CWE-521 (Weak Password Requirements)
**CVSS**: 5.3 (Medium)

**Description**:
The registration form only enforces a minimum password length of 6 characters. There are no requirements for password complexity, which can lead to weak passwords being accepted.

**Location**:
- `/app/register.tsx` lines 75-77

**Impact**:
- Users can create weak passwords easily
- Increased risk of brute force attacks
- Poor user security posture

**Evidence**:
```typescript
// Current code - weak password validation
if (password.length < 6) {
  newErrors.password = 'Senha deve ter pelo menos 6 caracteres';
  isValid = false;
}
```

**Remediation**:
```typescript
// Fixed code - strong password validation
interface PasswordPolicy {
  minLength: number;
  requiresUppercase: boolean;
  requiresLowercase: boolean;
  requiresNumber: boolean;
  requiresSpecialChar: boolean;
}

const validatePassword = (password: string): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];
  const policy: PasswordPolicy = {
    minLength: 8,
    requiresUppercase: true,
    requiresLowercase: true,
    requiresNumber: true,
    requiresSpecialChar: true,
  };

  if (password.length < policy.minLength) {
    errors.push(`Senha deve ter pelo menos ${policy.minLength} caracteres`);
  }

  if (policy.requiresUppercase && !/[A-Z]/.test(password)) {
    errors.push('Senha deve conter pelo menos uma letra maiúscula');
  }

  if (policy.requiresLowercase && !/[a-z]/.test(password)) {
    errors.push('Senha deve conter pelo menos uma letra minúscula');
  }

  if (policy.requiresNumber && !/\d/.test(password)) {
    errors.push('Senha deve conter pelo menos um número');
  }

  if (policy.requiresSpecialChar && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('Senha deve conter pelo menos um caractere especial');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};
```

**Priority**: 🟡 P1 - Fix soon

---

### SEC-004: No input sanitization/validation on email and name fields (MEDIUM)
**Category**: Improper Input Validation
**CWE**: CWE-20 (Improper Input Validation)
**CVSS**: 5.3 (Medium)

**Description**:
Email and name inputs are only validated for presence and basic email format. There is no sanitization to prevent injection attacks, XSS, or malicious input.

**Location**:
- `/app/register.tsx` lines 62-71
- `/app/auth.tsx` lines 77-88

**Impact**:
- Potential for XSS through name fields if displayed without sanitization
- Email header injection if not properly handled on backend
- Potential for log injection attacks

**Remediation**:
```typescript
// Add input sanitization utility
import { z } from 'zod';

const emailSchema = z.string().email().max(255).transform((email) => {
  return email.toLowerCase().trim();
});

const nameSchema = z.string()
  .min(2, 'Nome deve ter pelo menos 2 caracteres')
  .max(100, 'Nome muito longo')
  .transform((name) => {
    // Remove potentially dangerous characters
    return name.trim().replace(/[<>{}]/g, '');
  });

const passwordSchema = z.string().min(8);

// Usage in registration
const validatedEmail = emailSchema.parse(email);
const validatedName = nameSchema.parse(name);
```

**Priority**: 🟡 P1 - Fix soon

---

### SEC-005: No rate limiting on authentication endpoints (MEDIUM)
**Category**: Denial of Service
**CWE**: CWE-770 (Allocation of Resources Without Limits)
**CVSS**: 5.3 (Medium)

**Description**:
The authentication flow has no client-side or server-side rate limiting. This allows for unlimited login attempts, which facilitates brute force attacks.

**Location**:
- `/src/mocks/routes/auth.ts` (no rate limiting implemented)
- `/app/auth.tsx` (no client-side rate limiting)

**Impact**:
- Brute force attacks can be attempted without delay
- Account enumeration possible through timing attacks
- Resource exhaustion on server

**Remediation**:

Client-side (prevent UI spamming):
```typescript
import { useCallback } from 'react';
import { debounce } from 'lodash.debounce';

const handleLogin = useCallback(
  debounce(async () => {
    if (!validateInputs()) return;
    // Login logic
  }, 300),
  [email, password]
);
```

Server-side (in real backend):
```typescript
// Rate limiting middleware example (express-rate-limit)
import rateLimit from 'express-rate-limit';

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window
  message: {
    error: 'Muitas tentativas de login. Tente novamente em 15 minutos.',
  },
  skipSuccessfulRequests: true,
});

app.post('/api/auth/login', loginLimiter, loginHandler);
```

**Priority**: 🟡 P1 - Fix soon

---

### SEC-006: Development demo token hardcoded (LOW)
**Category**: Information Disclosure
**CWE**: CWE-798 (Use of Hard-coded Credentials)
**CVSS**: 3.1 (Low)

**Description**:
A demo token is hardcoded in the dependency container for development mode. While this is behind a `__DEV__` check, it represents a poor security practice that could lead to accidental exposure in production.

**Location**:
- `/src/config/dependencies.ts` lines 71-74

**Impact**:
- Potential for accidental use in production if `__DEV__` is improperly configured
- Demo tokens could be used for development environments if not properly secured

**Evidence**:
```typescript
// Current code
if (__DEV__) {
  this._httpClient.setAuthToken('demo_token_123');
}
```

**Remediation**:
```typescript
// Fixed code - remove hardcoded token
// Use environment variable instead
if (__DEV__) {
  const demoToken = process.env.EXPO_PUBLIC_DEMO_TOKEN;
  if (demoToken) {
    this._httpClient.setAuthToken(demoToken);
  }
}
```

**Priority**: 🟢 P2 - Fix when possible

---

### SEC-007: Missing HTTPS enforcement in development (MEDIUM)
**Category**: Insecure Communication
**CWE**: CWE-319 (Cleartext Transmission of Sensitive Information)
**CVSS**: 5.9 (Medium)

**Description**:
The API configuration defaults to HTTP in development mode (`http://192.168.100.40:3000`). While acceptable for local development, this should be clearly documented and ideally use HTTPS even in development.

**Location**:
- `/src/config/api.ts` line 19

**Impact**:
- Credentials transmitted in cleartext during development
- Sensitive data potentially exposed on local network
- Bad security practices reinforced

**Evidence**:
```typescript
// Current code
return 'http://192.168.100.40:3000/api/v1';
```

**Remediation**:
```typescript
// Fixed code
export const getApiBaseUrl = (): string => {
  // Production requires HTTPS
  if (!__DEV__) {
    const url = process.env.EXPO_PUBLIC_API_URL || 'https://api.staygo.com/api/v1';
    if (!url.startsWith('https://')) {
      console.warn('Production API should use HTTPS');
    }
    return url;
  }

  // Development - use HTTPS if available, warn if using HTTP
  const devUrl = process.env.EXPO_PUBLIC_API_URL || 'http://192.168.100.40:3000/api/v1';
  if (!devUrl.startsWith('https://')) {
    console.warn('Development mode: Using insecure HTTP. Use HTTPS in production.');
  }
  return devUrl;
};
```

**Priority**: 🟡 P1 - Document and secure

---

## Dependency Scan

```bash
npm audit
```

**Results**: 9 vulnerabilities found (4 moderate, 5 high)

### Vulnerability Details

| Package | Severity | CVE/Advisory | Status |
|---------|----------|--------------|--------|
| node-fetch | High | GHSA-r683-j2x4-v87g | Needs update |
| postcss | Moderate | GHSA-qx2v-qp2m-jg93 | Needs update |
| expo (and related) | High/Moderate | Multiple | Needs update |
| react-native-* | Moderate | Multiple | Needs update |

**Recommendation**: Run `npm audit fix` and manually update vulnerable packages.

---

## OWASP Mobile Top 10 Compliance

| # | Category | Status | Notes |
|---|----------|--------|-------|
| M1 | Improper Platform Usage | ⚠️ Review | AsyncStorage used instead of SecureStore (SEC-001) |
| M2 | Insecure Data Storage | 🔴 Fail | Tokens stored unencrypted (SEC-001) |
| M3 | Insecure Communication | ⚠️ Review | HTTP used in dev (SEC-007) |
| M4 | Insecure Authentication | ⚠️ Review | Weak password policy (SEC-003) |
| M5 | Insufficient Cryptography | ✅ Pass | N/A - Not using custom crypto |
| M6 | Insecure Authorization | ✅ Pass | Token-based auth implemented correctly |
| M7 | Client Code Quality | ✅ Pass | TypeScript, linting in place |
| M8 | Code Tampering | ✅ Pass | Expo provides build verification |
| M9 | Reverse Engineering | ⚠️ Review | Consider code obfuscation |
| M10 | Extraneous Functionality | ⚠️ Review | Dev demo token (SEC-006) |

**Overall OWASP Compliance**: 5 Pass, 4 Review, 1 Fail

---

## OWASP Web Top 10 Compliance (for API interactions)

| # | Category | Status | Notes |
|---|----------|--------|-------|
| A01 | Broken Access Control | ✅ Pass | Token validation implemented |
| A02 | Cryptographic Failures | 🔴 Fail | Tokens stored unencrypted (SEC-001) |
| A03 | Injection | ⚠️ Review | No input sanitization (SEC-004) |
| A04 | Insecure Design | ⚠️ Review | Weak password policy (SEC-003) |
| A05 | Security Misconfiguration | ⚠️ Review | HTTP in dev (SEC-007) |
| A06 | Vulnerable Components | 🔴 Fail | Known vulnerabilities (SEC-002) |
| A07 | Auth Failures | ⚠️ Review | No rate limiting (SEC-005) |
| A08 | Data Integrity | ✅ Pass | N/A - Not relevant for auth flow |
| A09 | Logging Failures | ✅ Pass | No sensitive data in logs |
| A10 | SSRF | ✅ Pass | N/A - Not making outbound requests based on user input |

**Overall Web OWASP Compliance**: 3 Pass, 5 Review, 2 Fail

---

## Positive Security Findings

### Good Practices Implemented:

1. **Token Refresh Logic** (Lines 115-267 in httpClient.ts)
   - Proper handling of 401 errors
   - Queueing of concurrent requests during refresh
   - Prevention of infinite refresh loops
   - Automatic retry after successful refresh

2. **Error Handling**
   - Generic error messages prevent information disclosure
   - No sensitive data exposed in error responses
   - Proper error propagation

3. **Token Expiration Handling**
   - Proper validation of token expiration
   - Automatic logout on refresh failure
   - Clear user notification of session expiration

4. **Session Management**
   - Complete token cleanup on logout
   - Query cache clearing on logout
   - Auth guard components for protected routes

5. **Mock Security**
   - Password hashing noted as TODO in comments
   - Generic error messages even in mock
   - Proper separation of auth token models

---

## Compliance Checklist

### LGPD (Brazilian GDPR)
- [x] Data minimization (only storing necessary user data)
- [x] User consent for data collection (via registration)
- [ ] Right to deletion (not yet implemented)
- [ ] Data encryption at rest (SEC-001 - needs SecureStore)
- [x] Secure data transmission (HTTPS in production, needs documentation)

### PCI DSS (Payment Security)
- [ ] Payment data never stored in app (not yet implemented)
- [ ] No sensitive logging (needs verification in production)
- [x] Secure transmission to payment provider (HTTPS)
- [x] Tokens used instead of raw credentials

---

## Remediation Priority

### Immediate (P0) - Blocker for Production
1. **SEC-001**: Replace AsyncStorage with SecureStore for token storage
2. **SEC-002**: Fix all known dependency vulnerabilities

### Short-term (P1) - Fix in Next Sprint
3. **SEC-003**: Implement strong password policy
4. **SEC-004**: Add input sanitization and validation
5. **SEC-005**: Implement rate limiting
6. **SEC-007**: Document HTTPS requirement and enforce in production

### Long-term (P2) - Improvements
7. **SEC-006**: Remove hardcoded demo token
8. Consider certificate pinning
9. Implement code obfuscation
10. Add biometric authentication support

---

## Best Practices Recommendations

### 1. Token Management
- Use Expo SecureStore for all sensitive data
- Implement short-lived access tokens (15 minutes) - ✅ Already done
- Store refresh tokens with additional protection
- Consider implementing token rotation on every request

### 2. Password Security
- Implement strong password requirements
- Add password strength indicator
- Implement password history checking
- Add account lockout after failed attempts

### 3. API Security
- Enforce HTTPS in production
- Implement certificate pinning
- Add request signing for sensitive operations
- Implement API versioning with deprecation policy

### 4. Input Validation
- Use a validation library (Zod, Yup, Joi)
- Validate all inputs on client and server
- Sanitize all data before storage/display
- Implement length limits on all fields

### 5. Session Management
- Implement session timeout with warning
- Add "remember me" functionality with security trade-offs
- Implement concurrent session limits
- Add session revocation on password change

### 6. Error Handling
- Never expose internal errors to users
- Log security events server-side
- Implement error rate monitoring
- Add security event alerting

### 7. Dependency Management
- Implement automated dependency scanning in CI/CD
- Subscribe to security advisories
- Regularly update dependencies
- Use dependency lock files

---

## Approval Status

🟡 **CONDITIONAL APPROVAL**

**Blocking Issues**:
1. Token storage must be migrated from AsyncStorage to SecureStore (SEC-001)
2. All known dependency vulnerabilities must be addressed (SEC-002)

**Recommended Actions Before Production**:
- Implement strong password policy (SEC-003)
- Add input sanitization (SEC-004)
- Implement rate limiting (SEC-005)
- Document and enforce HTTPS (SEC-007)

**Timeline**:
- P0 issues: Fix before next release
- P1 issues: Fix within 2 sprints
- P2 issues: Address in next security review cycle

---

## Test Recommendations

### Security Testing to Perform:
1. **Token Storage Testing**: Verify tokens are stored securely
2. **Token Expiration Testing**: Verify automatic refresh works correctly
3. **Session Management Testing**: Test logout, timeout, and concurrent sessions
4. **Input Validation Testing**: Test for injection attempts
5. **Rate Limiting Testing**: Verify brute force protection
6. **Error Handling Testing**: Verify no sensitive data in errors
7. **Network Security Testing**: Verify HTTPS enforcement
8. **Dependency Scanning**: Regular automated scans

---

## Conclusion

The authentication flow demonstrates a solid understanding of token-based authentication with proper refresh logic and error handling. The implementation follows many best practices but requires immediate attention to token storage security and dependency vulnerabilities before production deployment.

The medium-severity issues around password policy, input validation, and rate limiting should be addressed in the short term to provide a comprehensive security posture.

**Next Review**: After P0 and P1 fixes are implemented

---

**Reviewed by**: Security Agent
**Date**: 2026-05-10
**Files Reviewed**: 8
**Lines of Code Reviewed**: ~1,200
**Review Duration**: Comprehensive Security Audit
