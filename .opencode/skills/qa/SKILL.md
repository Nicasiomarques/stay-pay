---
name: qa
description: Test feature and create quality report
---

# QA Agent - Testes e Qualidade

## 🧪 Testar e Validar

Executa testes completos da feature e cria relatório de qualidade.

## Como Usar

```
/qa <feature name ou implementação>
```

## Exemplos

```
/qa pix-payment
```

```
/qa Testar sistema de favoritos
```

```
/qa Validar filtros de busca
```

## O que o QA Agent faz

- Cria plano de testes
- Executa testes funcionais
- Testa edge cases
- Valida contra PRD
- Documenta bugs encontrados
- Cria relatório de qualidade

## O que é testado

- ✅ Acceptance criteria da PRD
- ✅ Fluxos principais (happy path)
- ✅ Edge cases e erros
- ✅ UI/UX consistency
- ✅ Performance básica
- ✅ Responsividade (iOS + Android)

## O que é criado

Relatório em `.claude/qa/[feature]-report.md`:
- Test scenarios e cases
- Resultados dos testes
- Bugs encontrados (com severidade)
- Taxa de pass/fail
- Recomendações

## Exemplo de Output

```markdown
# Test Report: Pix Payment

## Test Results
✅ TC-001: QR Code generates correctly
✅ TC-002: Countdown timer works
❌ TC-003: Payment confirmation flow

## Bugs Found
- BUG-001: Timer doesn't update (Major)
- BUG-002: Copy button not working (Minor)

## Pass Rate: 75%
## Recommendation: Fix Major bug before release
```

## Critérios de Aprovação

- ✅ Todos os acceptance criteria pass
- ✅ Zero blocker/critical bugs
- ✅ Major bugs documentados
- ✅ Testado em iOS e Android

## Próximos Passos

Após QA, use:
- `/security` - Para revisão de segurança
- `/pipeline` - Para continuar para staging

## Status Possíveis

- ✅ **APPROVED** - Pronto para production
- ⚠️ **CONDITIONAL** - Corrigir issues X antes
- ❌ **REJECTED** - Blocadores encontrados

---

## 🎯 Boas Práticas QA para React Native

### Test Planning

**Crie casos de teste baseados em cenários**
```
Feature: Pagamento Pix

Cenário 1: QR Code gerado com sucesso
  Given usuário está na tela de pagamento
  And seleciona método Pix
  When clica em "Gerar QR Code"
  Then QR Code é exibido
  And timer de 15 minutos inicia

Cenário 2: Pagamento confirmado
  Given QR Code foi gerado
  When pagamento é aprovado
  Then usuário é redirecionado para confirmação
  And status "Aprovado" é exibido

Cenário 3: QR Code expirado
  Given QR Code foi gerado
  And timer chegou a zero
  When tentativa de pagamento ocorre
  Then mensagem de expiração é exibida
  And opção de gerar novo QR é oferecida
```

### Test Categories

**1. Functional Tests**
- Verificar funcionalidades conforme PRD
- Testar todos os fluxos de usuário
- Validar regras de negócio
- Verificar integrações de API

**2. UI/UX Tests**
- Verificar layout em diferentes tamanhos de tela
- Testar dark mode
- Verificar tipografia e cores
- Validar animações e transições
- Testar acessibilidade (VoiceOver, TalkBack)

**3. Performance Tests**
- Medir tempo de carregamento de telas
- Verificar uso de memória
- Testar scrolls longos (FlatList)
- Medir frame rate durante animações
- Testar com dados grandes

**4. Edge Cases**
- Dados vazios ou null
- Conexão de internet lenta
- Sem conexão de internet
- Respostas de erro da API
- Dados malformados
- Limites numéricos (máx/mín)

### Test Matrices

**Platform x Screen Size**
```
              iPhone SE   iPhone 14   iPhone 14 Pro Max
iOS 17        ✅           ✅           ✅

              Android S   Android T   Android 14
Small Phone   ✅           ✅           ✅
Tablet        ✅           ✅           ✅
```

**Network Conditions**
```
Condição          Testado?  Notas
WiFi (fast)       ✅
WiFi (slow)       ⏳
4G                ⏳
3G                ⏳
Sem conexão       ⏳
Intermitente      ⏳
```

### Bug Severity Classification

**🔴 Critical (Blocker)**
- App crash em cenário principal
- Perda de dados
- Impossível completar fluxo principal
- Issue de segurança
- Exemplo: App crash ao tentar pagamento

**🟠 High (Major)**
- Fluxo importante não funciona
- Workaround possível mas inconveniente
- Performance inaceitável (>3s)
- Exemplo: Timer do Pix não atualiza

**🟡 Medium (Minor)**
- Funcionalidade não crítica com problemas
- Workaround fácil
- UI não ideal mas funcional
- Exemplo: Botão não alinhado corretamente

**🟢 Low (Trivial)**
- Cosmético
- Não afeta funcionalidade
- Exemplo: Texto com erro gramatical

### Test Execution Checklist

**Pre-Test Setup**
- [ ] Build de teste preparado
- [ ] Dados de teste disponíveis
- [ ] Ambiente configurado (dev/prod mock)
- [ ] Devices disponíveis (iOS + Android)
- [ ] Network conditions configuradas

**During Testing**
- [ ] Seguir script de testes
- [ ] Documentar desvios
- [ ] Capturar screenshots de issues
- [ ] Gravar vídeos de bugs visuais
- [ ] Anotar performance metrics

**Post-Test**
- [ ] Compilar resultados
- [ ] Categorizar bugs
- [ ] Calcular pass rate
- [ ] Escrever recomendações
- [ ] Priorizar fixes

### UI/UX Testing

**Visual Regression**
```
Componente     Screen Anterior    Screen Atual    Status
HotelCard      baseline.png       current.png      ✅
BookingForm    baseline.png       current.png      ⚠️
PaymentScreen  baseline.png       current.png      ❌
```

**Accessibility Checklist**
- [ ] Contrast ratio mínimo 4.5:1 para texto
- [ ] Touch targets mínimo 44x44px
- [ ] Labels em todos os inputs
- [ ] VoiceOver anuncia elementos corretamente
- [ ] Navegação por teclado funciona
- [ ] Focus order é lógico

**Dark Mode Testing**
```
Element              Light    Dark    Status
Primary text         ✅        ✅       ✅
Secondary text       ✅        ✅       ✅
Backgrounds          ✅        ✅       ✅
Borders              ✅        ✅       ✅
Icons                ✅        ✅       ✅
Images               ✅        ⚠️      ⚠️
```

### Performance Testing

**Metrics to Track**
```typescript
// Startup time
const startTime = Date.now();
// App launch
const startupTime = Date.now() - startTime;
// Target: < 2s

// Screen load time
const screenStart = Date.now();
navigation.navigate('HotelDetail');
const screenLoadTime = Date.now() - screenStart;
// Target: < 500ms

// Frame rate during animations
// Target: 60fps steady, no drops

// Memory usage
// Target: < 150MB steady state

// Bundle size
// Target: < 50MB main bundle
```

**FlatList Performance**
```
Test                          Result    Target
Render 1000 items             ✅       流畅
Scroll to bottom              ✅        无卡顿
Fling performance             ✅        Smooth
Memory usage (1000 items)    ✅        < 100MB
First render (20 items)       ✅        < 300ms
```

### API Testing

**Response Testing**
```
Endpoint      Scenario            Expected    Actual    Status
GET /hotels   Success (200)       ✅          ✅        ✅
GET /hotels   Empty result        ✅          ✅        ✅
GET /hotels   Network error       ✅          ✅        ✅
GET /hotels   Timeout             ✅          ⚠️       ⚠️
POST /booking Success (201)       ✅          ✅        ✅
POST /booking Validation (400)    ✅          ✅        ✅
POST /booking Server error (500)  ✅          ✅        ✅
```

**Cache Testing**
```
Query           staleTime    Cache Hit?    Status
useHotels       5min         ✅            ✅
useHotelDetail  10min        ✅            ✅
useBookings     0min         ❌            ✅
```

### Edge Cases Testing

**Data Boundary Testing**
```typescript
// Test boundary values
const boundaryTests = [
  { input: 0, expected: 'error' },           // Too small
  { input: 1, expected: 'success' },         // Minimum valid
  { input: 999, expected: 'success' },       // Maximum valid
  { input: 1000, expected: 'error' },        // Too large
  { input: -1, expected: 'error' },          // Negative
  { input: null, expected: 'error' },        // Null
  { input: undefined, expected: 'error' },   // Undefined
];
```

**Empty States**
```
Component           Empty Data    Loading    Error
HotelList           ✅            ✅         ✅
BookingHistory      ✅            ✅         ✅
Favorites           ✅            ✅         ✅
Reviews             ✅            ✅         ✅
```

**Network Conditions**
```
Condição        Latência    Testes                              Status
WiFi Fast       10ms        Todos os cenários                   ✅
WiFi Slow       500ms       Loading states funcionam            ✅
4G              100ms       Performance aceitável                ✅
3G              1000ms      Timeout handling funciona           ⚠️
Offline         ∞          Mensagem de erro apropriada          ✅
Intermittent    Variável    Retry logic funciona                ⏳
```

### Test Automation (Futuro)

**Unit Tests (Jest)**
```typescript
describe('BookingContext', () => {
  it('calculates total correctly', () => {
    const { result } = renderHook(() => useBooking());
    // Test calculations
  });
});
```

**Component Tests (React Native Testing Library)**
```typescript
describe('HotelCard', () => {
  it('renders hotel information', () => {
    render(<HotelCard hotel={mockHotel} />);
    expect(getByText('Hotel Name')).toBeTruthy();
  });
});
```

**E2E Tests (Detox)**
```typescript
describe('Booking Flow', () => {
  it('completes booking successfully', async () => {
    await element(by.id('hotel-card')).tap();
    await element(by.id('book-button')).tap();
    await expect(element(by.id('confirmation'))).toBeVisible();
  });
});
```

### Test Report Template

```markdown
# QA Report: [Feature Name]

## Executive Summary
- **Feature**: [Feature name]
- **Date**: [Date]
- **Tester**: [Tester]
- **Pass Rate**: X%
- **Status**: ✅ APPROVED / ⚠️ CONDITIONAL / ❌ REJECTED

## Test Results Summary
- Total Tests: X
- Passed: Y
- Failed: Z
- Skipped: N

## Test Coverage
- [x] Functional Tests
- [x] UI/UX Tests
- [x] Performance Tests
- [x] Edge Cases
- [x] Platform Tests (iOS/Android)

## Bugs Found

### 🔴 Critical (X bugs)
- BUG-XXX: [Description] - [Component] - [Severity]

### 🟠 High (X bugs)
- BUG-XXX: [Description] - [Component] - [Severity]

### 🟡 Medium (X bugs)
- BUG-XXX: [Description] - [Component] - [Severity]

### 🟢 Low (X bugs)
- BUG-XXX: [Description] - [Component] - [Severity]

## Performance Metrics
| Metric                | Value    | Target    | Status |
|-----------------------|----------|-----------|--------|
| App Startup           | Xms      | <2000ms   | ✅      |
| Screen Load           | Xms      | <500ms    | ✅      |
| Frame Rate            | Xfps     | 60fps     | ✅      |
| Memory Usage          | XMB      | <150MB    | ✅      |

## Recommendations
1. [Priority 1 recommendation]
2. [Priority 2 recommendation]
3. [Priority 3 recommendation]

## Next Steps
- [ ] Fix critical bugs before release
- [ ] Address high severity bugs
- [ ] Schedule follow-up testing for fixes

## Screenshots
[Attach screenshots of issues]

---
**Sign-off**: Tester Name, Date
**Reviewed by**: [Reviewer], Date
```

### Regression Testing

**Quando fazer regression testing:**
- Antes de cada release
- Após fixes críticos
- Após mudanças em features dependentes
- Após atualizações de dependências major

**Regression Checklist**
- [ ] Fluxos principais funcionam
- [ ] Bugs fixados permanecem fixados
- [ ] Performance não degradou
- [ ] Novas features não quebraram existentes

---

## Referências Úteis

- [React Native Testing Documentation](https://reactnative.dev/docs/testing-overview)
- [Detox E2E Testing](https://wix.github.io/Detox/)
- [React Native Testing Library](https://callstack.github.io/react-native-testing-library/)
- [Jest Documentation](https://jestjs.io/docs/getting-started)
