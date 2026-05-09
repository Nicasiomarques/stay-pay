---
name: security
description: Security review and vulnerability assessment
---

# Security Agent - Revisão de Segurança

## 🔒 Revisão de Segurança

Executa revisão de segurança completa da implementação.

## Como Usar

```
/security <feature name>
```

## Exemplos

```
/security pix-payment
```

```
/security Revisar sistema de autenticação
```

```
/security Validar favoritos implementation
```

## O que o Security Agent faz

- Analisa código por vulnerabilidades
- Verifica OWASP Mobile Top 10
- Scaneia dependências
- Valida compliance (LGPD, PCI DSS)
- Testa por issues comuns
- Fornece recomendações

## O que é verificado

- 🔐 Hardcoded credentials
- 🔐 Sensitive data em logs
- 🔐 Input validation
- 🔐 API security
- 🔐 Data encryption
- 🔐 Dependencies vulnerabilities
- 🔐 Compliance requirements

## O que é criado

Relatório em `.claude/security/[feature]-security.md`:
- Findings detalhados
- Classificação por severidade
- Code examples de fix
- Checklists de compliance
- Recomendações priorizadas

## Exemplo de Output

```markdown
# Security Review: Pix Payment

## Executive Summary
Overall Risk: 🟡 Medium
Findings: 3 total (0 Critical, 1 High, 2 Medium)

## Findings
- SEC-001: QR expiration not enforced (HIGH)
- SEC-002: Sensitive data logged (MEDIUM)
- SEC-003: No rate limiting (MEDIUM)

## OWASP Mobile Top 10
M1-M10: ✅ Pass (com notas)

## Approval: 🟡 CONDITIONAL
Fix High finding before production.
```

## Níveis de Severidade

- 🔴 **Critical**: Bloqueia deployment imediatamente
- 🟠 **High**: Fix antes de production
- 🟡 **Medium**: Fix em breve
- 🟢 **Low**: Fix quando possível

## Critérios de Aprovação

- ✅ Zero Critical vulnerabilities
- ✅ High findings documentados com plano de fix
- ✅ Dependencies scan limpo
- ✅ Compliance requirements atendidos

## Próximos Passos

Após Security, use:
- `/deploy` - Para deploy para staging
- `/pipeline` - Para completar a pipeline

## Status Possíveis

- ✅ **APPROVED** - Pronto para production
- 🟡 **CONDITIONAL** - Corrigir High antes
- ❌ **REJECTED** - Critical issues encontrados

---

## 🛡️ Boas Práticas de Segurança React Native

### OWASP Mobile Top 10

**M1: Improper Platform Usage**
```typescript
// ❌ Ruim - Usando AsyncStorage para dados sensíveis
await AsyncStorage.setItem('password', userPassword);

// ✅ Bom - Usando SecureStore
import * as SecureStore from 'expo-secure-store';
await SecureStore.setItemAsync('password', userPassword, {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
});
```

**M2: Insecure Data Storage**
```typescript
// ❌ Ruim - Logs com dados sensíveis
console.log('User token:', authToken);
console.log('Payment response:', paymentData);

// ✅ Bom - Remover dados sensíveis em produção
const log = __DEV__ ? console.log : () => {};
log('Payment processed'); // Sem dados sensíveis

// Ou sanitizar logs
const sanitizeToken = (token: string) => 
  `${token.slice(0, 8)}...${token.slice(-4)}`;
```

**M3: Insecure Communication**
```typescript
// ❌ Ruim - HTTP sem SSL
fetch('http://api.example.com/data');

// ✅ Bom - Sempre HTTPS
fetch('https://api.example.com/data', {
  headers: {
    'Content-Type': 'application/json',
  },
});

// ✅ Bom - Certificate pinning (em produção)
import { NetworkingModule } from 'react-native-networking';
NetworkingModule.addCertificatePinningOverride({
  'api.example.com': {
    certificateHash: 'hash_do_certificado',
  },
});
```

**M4: Insecure Authentication**
```typescript
// ❌ Ruim - Token em AsyncStorage sem expiração
await AsyncStorage.setItem('token', response.token);

// ✅ Bom - Token com refresh e expiração
const authState = {
  accessToken: response.accessToken,
  refreshToken: response.refreshToken,
  expiresAt: Date.now() + response.expiresIn * 1000,
};
await SecureStore.setItemAsync('auth', JSON.stringify(authState));

// Implementar refresh automático
const refreshIfNeeded = async () => {
  const auth = JSON.parse(await SecureStore.getItemAsync('auth'));
  if (Date.now() >= auth.expiresAt - 300000) { // 5min antes
    return await refreshToken(auth.refreshToken);
  }
  return auth.accessToken;
};
```

**M5: Insufficient Cryptography**
```typescript
// ❌ Ruim - Sem criptografia
await AsyncStorage.setItem('creditCard', cardNumber);

// ✅ Bom - Criptografia AES-256
import CryptoJS from 'crypto-js';

const encrypt = (data: string, key: string) => 
  CryptoJS.AES.encrypt(data, key).toString();

const decrypt = (ciphertext: string, key: string) => 
  CryptoJS.AES.decrypt(ciphertext, key).toString(CryptoJS.enc.Utf8);

const encrypted = encrypt(cardNumber, encryptionKey);
await SecureStore.setItemAsync('card', encrypted);
```

**M6: Insecure Authorization**
```typescript
// ❌ Ruim - Verificar apenas no client
const isAdmin = user.role === 'admin';

// ✅ Bom - Verificar em ambas as pontas
const response = await api.delete(`/hotels/${id}`);
// Server valida se user tem permissão
if (response.status === 403) {
  Toast.show({ type: 'error', text1: 'Sem permissão' });
}
```

**M7: Client Code Quality**
```typescript
// ❌ Ruim - Eval ou código dinâmico
const code = userInput;
eval(code);

// ✅ Bom - Evitar eval e código dinâmico
// Se necessário, usar JSI com validação estrita

// ❌ Ruim - Debug code em produção
console.log('Debug info:', sensitiveData);
debugger;

// ✅ Bom - Remover debug code em produção
if (__DEV__) {
  console.log('Debug info:', sanitizedData);
}
```

**M8: Code Tampering**
```typescript
// ✅ Bom - Detectar jailbreak/root
import { JailMonkey } from 'jail-monkey';

if (JailMonkey.isJailBroken()) {
  Alert.alert(
    'Atenção',
    'Dispositivo com segurança comprometida',
    [{ text: 'OK', onPress: () => BackHandler.exitApp() }]
  );
}

// ✅ Bom - Integrity checks
const checkIntegrity = async () => {
  const response = await fetch('https://api.example.com/integrity');
  const expectedHash = await response.text();
  const actualHash = computeAppBundleHash();
  
  if (expectedHash !== actualHash) {
    // App foi modificado
  }
};
```

**M9: Reverse Engineering**
```typescript
// ✅ Bom - Ofuscar código em produção
// No Proguard (Android) ou configuração de release (iOS)

// ✅ Bom - Não incluir código sensível no bundle
// Keys e secrets devem vir de backend

// ❌ Ruim - API keys hardcoded
const API_KEY = 'sk_live_1234567890abcdef';

// ✅ Bom - Buscar do backend
const { apiKey } = await api.get('/config/public');
```

**M10: Extraneous Functionality**
```typescript
// ❌ Ruim - Debug hooks esquecidos
if (__DEV__) {
  // Debug panel
}

// ✅ Bom - Remover em produção
// Valide que features de debug não estão em produção

// ❌ Ruim - Endpoints de teste ativos
fetch('https://api.example.com/test/debug');

// ✅ Bom - Desabilitar em production
const TEST_ENDPOINTS = __DEV__ ? 
  'https://api-test.example.com' : 
  'https://api.example.com';
```

### Secure Storage Patterns

**Hierarquia de Armazenamento**
```typescript
// ✅ Bom - Escolha baseada na sensibilidade

// 1. Memória (mais temporário)
const sessionData = useState(null);

// 2. AsyncStorage (configurações não sensíveis)
await AsyncStorage.setItem('user-preferences', JSON.stringify(prefs));

// 3. SecureStore (dados sensíveis)
await SecureStore.setItemAsync('auth-token', token);

// 4. Keychain/Keystore (mais sensível)
await SecureStore.setItemAsync('biometric-key', key, {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
});
```

**Biometric Authentication**
```typescript
import * as LocalAuthentication from 'expo-local-authentication';

const authenticate = async () => {
  const hasHardware = await LocalAuthentication.hasHardwareAsync();
  if (!hasHardware) {
    return false;
  }

  const isEnrolled = await LocalAuthentication.isEnrolledAsync();
  if (!isEnrolled) {
    return false;
  }

  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: 'Autentique para continuar',
    fallbackLabel: 'Usar senha',
  });

  return result.success;
};
```

### API Security

**Rate Limiting no Client**
```typescript
// ✅ Bom - Implementar rate limiting local
class RateLimiter {
  private requests: Map<string, number[]> = new Map();
  
  canMakeRequest(endpoint: string, maxRequests = 5, windowMs = 60000) {
    const now = Date.now();
    const timestamps = this.requests.get(endpoint) || [];
    
    // Remover timestamps antigos
    const recent = timestamps.filter(t => now - t < windowMs);
    
    if (recent.length >= maxRequests) {
      return false;
    }
    
    recent.push(now);
    this.requests.set(endpoint, recent);
    return true;
  }
}

const limiter = new RateLimiter();

const apiCall = async (endpoint: string) => {
  if (!limiter.canMakeRequest(endpoint)) {
    throw new Error('Muitas requisições. Tente novamente mais tarde.');
  }
  return fetch(endpoint);
};
```

**Request Signing**
```typescript
// ✅ Bom - Assinar requests críticos
const signRequest = async (url: string, body: any) => {
  const timestamp = Date.now();
  const payload = JSON.stringify({ url, body, timestamp });
  const signature = await CryptoJS.HmacSHA256(
    payload,
    apiSecret
  ).toString();
  
  return {
    headers: {
      'X-Timestamp': timestamp.toString(),
      'X-Signature': signature,
    },
  };
};
```

### Input Validation

**Validar todos os inputs**
```typescript
// ✅ Bom - Sanitizar e validar
const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const sanitizeInput = (input: string): string => {
  return input
    .trim()
    .replace(/[<>]/g, '') // Remover caracteres HTML perigosos
    .slice(0, 1000); // Limitar tamanho
};

const handleBooking = async (data: BookingData) => {
  if (!validateEmail(data.email)) {
    throw new Error('Email inválido');
  }
  
  const sanitized = {
    ...data,
    notes: sanitizeInput(data.notes),
  };
  
  return api.createBooking(sanitized);
};
```

### Deep Link Security

**Validar deep links**
```typescript
import * as Linking from 'expo-linking';

const handleDeepLink = (url: string) => {
  const parsed = Linking.parse(url);
  
  // ✅ Bom - Validar domínio
  const allowedDomains = ['staygo.com', 'app.staygo.com'];
  if (!allowedDomains.includes(parsed.hostname)) {
    console.warn('Deep link de domínio não permitido');
    return;
  }
  
  // ✅ Bom - Validar caminho
  const allowedPaths = ['/hotel', '/booking', '/payment'];
  if (!allowedPaths.some(path => parsed.path?.startsWith(path))) {
    console.warn('Deep link path não permitido');
    return;
  }
  
  // Processar deep link
};
```

### Dependency Scanning

**Audit dependencies regularmente**
```bash
# npm audit
npm audit

# yarn audit
yarn audit

# Snyk (mais completo)
npx snyk test

# Dependabot no GitHub para updates automáticos
```

**Revisar dependências antes de adicionar**
```bash
# npm install com flags de segurança
npm install package-name --dry-run --audit

# Verificar histórico do pacote
npm view package-name

# Verificar licenças
npm ls --json | grep license
```

### Data Privacy (LGPD/GDPR)

**Consentimento**
```typescript
// ✅ Bom - Request consentimento explicitamente
const requestTrackingPermission = async () => {
  const { status } = await StatusBar.getTrackingPermissionsAsync();
  
  if (status !== 'granted') {
    const { status: newStatus } = await StatusBar.requestTrackingPermissionsAsync();
    if (newStatus !== 'granted') {
      // Feature de tracking fica desabilitada
      return false;
    }
  }
  
  return true;
};
```

**Direito ao esquecimento**
```typescript
// ✅ Bom - Implementar delete de dados
const deleteAccount = async () => {
  // Delete local
  await AsyncStorage.clear();
  await SecureStore.deleteAllItemsAsync();
  
  // Delete no servidor
  await api.delete('/account');
  
  // Reset state
  resetBooking();
  resetAuth();
};
```

**Data Minimization**
```typescript
// ✅ Bom - Coletar apenas dados necessários
interface BookingData {
  hotelId: string;
  dates: DateRange;
  guests: number;
  // ❌ Remover - não necessário para booking
  // age: number;
  // maritalStatus: string;
}
```

### Logging Security

**Sem logs sensíveis em produção**
```typescript
// ✅ Bom - Logger customizado
class SecureLogger {
  private isDev = __DEV__;
  
  log(message: string, data?: any) {
    if (!this.isDev) return;
    
    // Sanitizar dados sensíveis
    const sanitized = this.sanitize(data);
    console.log(message, sanitized);
  }
  
  private sanitize(data: any): any {
    if (typeof data !== 'object') return data;
    
    const sensitiveKeys = ['password', 'token', 'creditCard', 'ssn'];
    const sanitized = { ...data };
    
    sensitiveKeys.forEach(key => {
      if (key in sanitized) {
        sanitized[key] = '[REDACTED]';
      }
    });
    
    return sanitized;
  }
}

const logger = new SecureLogger();

// Uso
logger.log('Booking created', bookingData);
// Em dev: mostra dados
// Em prod: não mostra nada
```

### Environment Variables

**Nunca commit secrets**
```typescript
// .env (no .gitignore)
API_URL=https://api.staygo.com
API_KEY=live_xxxxx

// .env.example (commitar)
API_URL=https://api.staygo.com
API_KEY=your_api_key_here

// No código
const API_URL = Constants.expoConfig?.extra?.apiUrl || 
                process.env.EXPO_PUBLIC_API_URL;
```

**Secrets management para produção**
```typescript
// ✅ Bom - Buscar secrets do backend
const fetchConfig = async () => {
  const response = await fetch('/api/config/public');
  const config = await response.json();
  
  return {
    stripeKey: config.stripePublishableKey,
    firebaseConfig: config.firebaseConfig,
  };
};
```

### Certificate Pinning

**Implementar em produção**
```typescript
// ✅ Bom - Certificate pinning para APIs críticas
import { NetworkingModule } from 'react-native-networking';

const setupCertificatePinning = () => {
  if (__DEV__) return; // Não em dev
  
  NetworkingModule.addCertificatePinningOverride({
    'api.staygo.com': {
      certificateHash: [
        'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=',
        'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB=',
      ],
    },
    'payments.staygo.com': {
      certificateHash: [
        'CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC=',
      ],
    },
  });
  
  NetworkingModule.disableCertificatePinningForHost('dev-api.staygo.com');
};
```

### Security Checklist

**Pre-Production Checklist**
- [ ] Nenhum hardcoded credential no código
- [ ] Dados sensíveis em SecureStore, não AsyncStorage
- [ ] HTTPS em todas as conexões
- [ ] Certificate pinning configurado (produção)
- [ ] Logs sensíveis removidos em produção
- [ ] Input validation implementado
- [ ] Rate limiting implementado
- [ ] Jailbreak/root detection (se aplicável)
- [ ] Dependencies sem vulnerabilidades conhecidas
- [ ] LGPD/GDPR compliance implementado
- [ ] Biometric authentication para dados sensíveis
- [ ] Deep links validados
- [ ] Timeout em requisições de rede
- [ ] Error handling não expõe informações sensíveis

---

## Exemplo de Security Report

```markdown
# Security Review: Pix Payment Feature

## Executive Summary
**Feature**: Pix Payment Integration
**Date**: 2026-05-09
**Reviewer**: Security Agent
**Overall Risk**: 🟡 Medium
**Status**: 🟡 CONDITIONAL - Fix High findings before production

## Findings Summary
- **Total Findings**: 5
- **Critical**: 0
- **High**: 1
- **Medium**: 3
- **Low**: 1

## Detailed Findings

### SEC-001: QR Code expiration not enforced (HIGH)
**Location**: `src/screens/PixPaymentScreen.tsx:45`
**Description**: Timer mostra expiração mas QR ainda pode ser usado
**Risk**: Users podem pagar após expiração causando inconsistência
**Remediation**:
```typescript
// Adicionar validação no payment confirmation
const confirmPayment = async () => {
  const pix = await api.getPixDetails(bookingId);
  
  if (new Date(pix.expiresAt) < new Date()) {
    throw new Error('QR Code expirado. Gere um novo.');
  }
  
  // Continuar pagamento...
};
```
**Priority**: P0 - Fix before production

### SEC-002: Sensitive data in logs (MEDIUM)
**Location**: `src/hooks/queries/usePixPayment.ts:23`
**Description**: Token de pagamento logado em desenvolvimento
**Risk**: Logs podem ser expostos em crash reporting
**Remediation**:
```typescript
// Remover ou sanitizar logs
if (__DEV__) {
  console.log('Payment initiated:', {
    bookingId: booking.id,
    amount: booking.totalPrice,
    // Remover token
  });
}
```
**Priority**: P1

### SEC-003: No rate limiting on payment attempts (MEDIUM)
**Location**: `src/screens/PixPaymentScreen.tsx`
**Description**: User pode tentar gerar QR infinitamente
**Risk**: Abuso potencial, sobrecarga de API
**Remediation**:
```typescript
const maxAttempts = 3;
const attemptWindow = 60000; // 1 minuto

const canGenerateQR = () => {
  const recentAttempts = attempts.filter(
    t => Date.now() - t < attemptWindow
  );
  
  if (recentAttempts.length >= maxAttempts) {
    return false;
  }
  
  return true;
};
```
**Priority**: P1

### SEC-004: Copy button exposes full QR string (LOW)
**Location**: `src/components/PixQRCode.tsx:56`
**Description**: QR code copiável em texto puro
**Risk**: Baixo - QR já é visível
**Remediation**: Considerar remover ou validar necessidade
**Priority**: P3

### SEC-005: Missing biometric auth for payment (MEDIUM)
**Location**: `src/screens/PaymentScreen.tsx`
**Description**: Pagamentos altos sem autenticação adicional
**Risk**: Transações não autorizadas se phone for desbloqueado
**Remediation**:
```typescript
const requiresBiometric = (amount: number) => {
  return amount > 1000; // R$ 1000+
};

const processPayment = async (amount: number) => {
  if (requiresBiometric(amount)) {
    const auth = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Confirme pagamento de R$ ' + amount,
    });
    
    if (!auth.success) {
      throw new Error('Autenticação necessária');
    }
  }
  
  // Processar pagamento...
};
```
**Priority**: P2

## OWASP Mobile Top 10 Compliance

| Risk | Status | Notes |
|------|--------|-------|
| M1: Improper Platform Usage | ✅ Pass | | 
| M2: Insecure Data Storage | ⚠️ Note | Token em logs (SEC-002) |
| M3: Insecure Communication | ✅ Pass | HTTPS implementado |
| M4: Insecure Authentication | ✅ Pass | JWT com refresh |
| M5: Insufficient Cryptography | ✅ Pass | | 
| M6: Insecure Authorization | ✅ Pass | Server-side checks |
| M7: Client Code Quality | ✅ Pass | | 
| M8: Code Tampering | ⏳ TODO | Jailbreak detection pendente |
| M9: Reverse Engineering | ✅ Pass | Sem secrets hardcoded |
| M10: Extraneous Functionality | ✅ Pass | | 

## Compliance Status

### LGPD
- ✅ Data minimization implementado
- ✅ Consentimento obtido
- ⏳ TODO: Right to deletion não implementado

### PCI DSS (Payment Card Industry)
- N/A - Feature usa Pix, não cartões

## Dependencies Scan
```bash
npm audit
found 0 vulnerabilities
```

## Recommendations

### Before Production
1. **Fix SEC-001** - Validar expiração no server
2. **Remove sensitive logs** (SEC-002)
3. **Implement rate limiting** (SEC-003)

### Future Improvements
1. Implement jailbreak/root detection
2. Add biometric auth para payments altos
3. Implement certificate pinning para APIs de pagamento
4. Add right to deletion para LGPD compliance

## Approval Status
🟡 **CONDITIONAL APPROVAL**

Feature pode ir para staging APÓS:
- [x] SEC-001 fixado
- [x] SEC-002 fixado  
- [x] SEC-003 implementado

Re-review necessário após fixes.

---
**Reviewed by**: Security Agent
**Date**: 2026-05-09
**Next Review**: Após fixes de High findings
```

---

## Referências Úteis

- [OWASP Mobile Top 10](https://owasp.org/www-project-mobile-top-10/)
- [Expo SecureStore Documentation](https://docs.expo.dev/versions/latest/sdk/securestore/)
- [React Native Security Best Practices](https://github.com/tempestoso/high-impact-security-for-react-native-apps)
- [Mobile Security Testing Guide](https://owasp.org/www-project-mobile-security-testing-guide/)
