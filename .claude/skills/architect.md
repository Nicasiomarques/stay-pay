---
name: architect
description: Create technical design document from PRD
---

# Architect Agent - Design Técnico

## 🏗️ Criar Design Técnico

Utiliza o Architect Agent para transformar uma PRD em design técnico detalhado.

## Como Usar

```
/architect <PRD file ou feature name>
```

## Exemplos

```
/architect pix-payment
```

```
/architect .claude/prd/search-filters.md
```

```
/architect Sistema de notificações
```

## O que o Architect Agent faz

- Analisa a PRD
- Desenha a arquitetura da solução
- Define contratos de API
- Especifica modelos de dados
- Planeja a hierarquia de componentes
- Define estratégia de state management
- Identifica dependências técnicas

## O que é criado

- TDD completo em `.claude/design/[feature]-technical-design.md`
- Contratos de API (TypeScript)
- Modelos de dados
- Diagramas de componentes
- Estratégia de implementação
- Considerações de performance

## Exemplo de Output

```markdown
# TDD: Pix Payment - Technical Design

## System Architecture
### Component Hierarchy
```
PixPaymentScreen
├── QRCodeDisplay
├── CountdownTimer
└── PaymentStatus
```

## API Contract
POST /api/bookings/:id/pix-payment
GET /api/bookings/:id/pix-status

## Data Models
interface PixPayment {
  id: string;
  qrCode: string;
  status: 'pending' | 'approved' | 'expired';
}
```

## Pré-requisitos

- PRD deve existir em `.claude/prd/`
- Ou descrever a feature se não existe PRD

## Próximos Passos

Após criar o TDD, use:
- `/tasks` - Para criar tarefas de implementação
- `/pipeline` - Para continuar a pipeline

---

## 🏛️ Boas Práticas de Arquitetura React Native

### Component Architecture

**Hierarquia de Componentes**
```
App
├── Providers (GestureHandler, QueryClient, Contexts)
├── Navigation (Expo Router)
│   ├── Tabs Navigator
│   │   ├── Home Stack
│   │   ├── Favorites Stack
│   │   └── Profile Stack
│   └── Modal Stack
└── Screens
    ├── Shared Components
    └── Feature Components
```

**Princípios de Design**
1. **Single Responsibility**: Cada componente faz uma coisa bem
2. **Composition over Inheritance**: Compor componentes pequenos
3. **Props drilling minimization**: Usar Context para estado global
4. **Reusable components**: Componentes genéricos em `ui/`

**Estrutura de Componentes**
```
src/components/
├── ui/                          # Primitivos reutilizáveis
│   ├── Button.tsx               # Botão genérico
│   ├── Input.tsx                # Input genérico
│   ├── Card.tsx                 # Card genérico
│   ├── Loading.tsx              # Loading spinner
│   └── index.ts                 # Export barrel
├── shared/                      # Componentes de negócio compartilhados
│   ├── Header.tsx               # Header compartilhado
│   ├── SearchBar.tsx            # Search bar genérico
│   └── EmptyState.tsx           # Empty state genérico
└── [feature]/                   # Componentes específicos da feature
    ├── HotelCard.tsx            # Card específico para hotel
    ├── BookingSummary.tsx       # Resumo de booking
    └── [Feature]Components.tsx  # Outros componentes da feature
```

### State Management Strategy

**Decisão: Quando usar cada solução**
```typescript
// 1. useState - Estado local simples
const [isOpen, setIsOpen] = useState(false);

// 2. useReducer - Estado local complexo
const [form, dispatch] = useFormReducer(initialState);

// 3. Context API - Estado global compartilhado
const { booking, updateBooking } = useBooking();

// 4. React Query - Estado do servidor (API)
const { data, isLoading } = useHotels();

// 5. URL params - Estado de navegação
const { id } = useLocalSearchParams();

// 6. AsyncStorage - Persistência local
const [onboarding, setOnboarding] = useAsyncStorage('@onboarding', true);
```

**State Management Layers**
```
┌─────────────────────────────────────────┐
│           Server State                  │
│  (React Query - useHotels, useBookings) │
├─────────────────────────────────────────┤
│         Global State                    │
│  (Context - Booking, Auth, Onboarding)  │
├─────────────────────────────────────────┤
│          URL State                      │
│   (Router params, search params)        │
├─────────────────────────────────────────┤
│          Local State                    │
│     (useState, useReducer)              │
└─────────────────────────────────────────┘
```

### API Design

**Gateway Pattern**
```typescript
// src/repositories/HotelGateway.ts
class HotelGateway {
  private api = axios.create({
    baseURL: API_URL,
  });

  async findAll(filters: HotelFilters): Promise<Hotel[]> {
    const response = await this.api.get('/hotels', { params: filters });
    return response.data.map(hotel => HotelMapper.toDomain(hotel));
  }

  async findById(id: string): Promise<Hotel> {
    const response = await this.api.get(`/hotels/${id}`);
    return HotelMapper.toDomain(response.data);
  }

  async search(query: string): Promise<Hotel[]> {
    const response = await this.api.get('/hotels/search', { 
      params: { q: query } 
    });
    return response.data.map(hotel => HotelMapper.toDomain(hotel));
  }
}

export const hotelGateway = new HotelGateway();
```

**React Query Hooks**
```typescript
// src/hooks/queries/useHotels.ts
export function useHotels(filters?: HotelFilters) {
  return useQuery({
    queryKey: ['hotels', filters],
    queryFn: () => hotelGateway.findAll(filters),
    staleTime: 5 * 60 * 1000, // 5 minutos
  });
}

export function useHotel(id: string) {
  return useQuery({
    queryKey: ['hotel', id],
    queryFn: () => hotelGateway.findById(id),
    enabled: !!id,
  });
}

export function useSearchHotels(query: string) {
  return useQuery({
    queryKey: ['hotels', 'search', query],
    queryFn: () => hotelGateway.search(query),
    enabled: query.length > 2,
    staleTime: 2 * 60 * 1000, // 2 minutos
  });
}
```

### Navigation Architecture

**File-Based Routing**
```
app/
├── _layout.tsx                    # Layout raiz + providers
├── (tabs)/
│   ├── _layout.tsx                # Tab navigator config
│   ├── index.tsx                  # Home screen
│   ├── favorites.tsx              # Favorites screen
│   ├── bookings.tsx               # Bookings screen
│   └── profile.tsx                # Profile screen
├── onboarding/
│   └── index.tsx                  # Onboarding flow
├── hotel/
│   └── [id].tsx                   # Hotel detail (dynamic)
├── search.tsx                     # Search results
├── calendar.tsx                   # Date selection
├── payment.tsx                    # Payment screen
└── confirmation.tsx               # Booking confirmation
```

**Typed Navigation**
```typescript
// Definir tipos de parâmetros
type RootStackParamList = {
  Home: undefined;
  HotelDetail: { id: string };
  Search: { query?: string };
  Payment: { bookingId: string };
};

// Type-safe navigation
const navigateToHotel = (id: string) => {
  router.push({
    pathname: '/hotel/[id]',
    params: { id }
  } as any);
};
```

### Data Flow Architecture

**Unidirectional Data Flow**
```
User Action
    ↓
Event Handler
    ↓
State Update (setState/Context)
    ↓
Re-render
    ↓
Props to Children
    ↓
UI Update
```

**Component Communication Patterns**

1. **Parent to Child**: Props
```typescript
function Parent() {
  const [data, setData] = useState(null);
  return <Child data={data} />;
}
```

2. **Child to Parent**: Callback props
```typescript
function Parent() {
  const handleChange = (value) => {
    // Handle value from child
  };
  return <Child onChange={handleChange} />;
}
```

3. **Sibling**: Lift state up or use Context
```typescript
// Via Context
const FormContext = createContext();

function Parent() {
  const [formData, setFormData] = useState({});
  return (
    <FormContext.Provider value={{ formData, setFormData }}>
      <FieldA />
      <FieldB />
    </FormContext.Provider>
  );
}
```

4. **Deep nesting**: Context or composition
```typescript
// Context approach
const useTheme = () => useContext(ThemeContext);

// Composition approach
<Section>
  <SectionHeader />
  <SectionContent />
</Section>
```

### Performance Architecture

**Code Splitting Strategy**
```typescript
// Lazy load telas pesadas
const HotelDetail = lazy(() => import('./screens/HotelDetail'));
const Payment = lazy(() => import('./screens/Payment'));

// Image optimization
<Image 
  source={{ uri: hotel.thumbnail }}
  style={{ width: 200, height: 200 }}
  resizeMode="cover"
  defaultSource={require('./placeholder.png')}
/>
```

**Rendering Optimization**
```typescript
// Memoize componentes pesados
const HotelCard = memo(({ hotel }) => {
  return <View>...</View>;
}, (prev, next) => prev.hotel.id === next.hotel.id);

// Memoize valores calculados
const sortedHotels = useMemo(() => 
  hotels.sort(h => h.rating).reverse(),
  [hotels]
);

// Memoize callbacks
const handlePress = useCallback((hotel) => {
  router.push(`/hotel/${hotel.id}`);
}, []);
```

### Error Architecture

**Error Boundaries**
```typescript
// src/components/shared/ErrorBoundary.tsx
class ErrorBoundary extends React.Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught:', error, errorInfo);
    // Enviar para error tracking (Sentry, etc.)
  }

  render() {
    if (this.state.hasError) {
      return <ErrorScreen error={this.state.error} />;
    }
    return this.props.children;
  }
}

// Uso
<ErrorBoundary>
  <App />
</ErrorBoundary>
```

**Error Handling in APIs**
```typescript
// Centralized error handling
const queryClient = new QueryClient({
  queryCache: combineReducers({
    onError: (error) => {
      if (error.status === 401) {
        // Redirect to login
        router.replace('/auth/login');
      }
    },
  }),
  mutationCache: combineReducers({
    onError: (error) => {
      Toast.show({
        type: 'error',
        text1: 'Erro na operação',
        text2: error.message,
      });
    },
  }),
});
```

### Testing Architecture

**Test Pyramid**
```
         E2E
        /   \
       /     \
     Integration
    /           \
   /             \
 Unit Tests  Unit Tests
```

**Testing Strategy**
- **Unit Tests**: Lógica de negócio, hooks, utils
- **Integration Tests**: Componentes + hooks + contexts
- **E2E Tests**: Fluxos completos com Detox

### Security Architecture

**Layers of Security**
```
┌─────────────────────────────┐
│   Client-Side Validation    │  First line of defense
├─────────────────────────────┤
│    API Request Signing      │  Ensure integrity
├─────────────────────────────┤
│    Secure Storage           │  Protect data at rest
├─────────────────────────────┤
│   HTTPS + Certificate       │  Protect data in transit
│   Pinning                   │
├─────────────────────────────┤
│   Server-Side Validation    │  Ultimate authority
└─────────────────────────────┘
```

### Scalability Architecture

**Modular Architecture**
```
src/
├── features/
│   ├── hotels/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── api/
│   │   └── types/
│   ├── bookings/
│   │   └── ...
│   └── payments/
│       └── ...
├── shared/
│   ├── ui/
│   ├── utils/
│   └── hooks/
└── core/
    ├── navigation/
    ├── storage/
    └── config/
```

**Feature-based structure advantages:**
- Easy to add/remove features
- Clear boundaries between features
- Parallel development
- Independent testing

### Monitoring & Analytics

**Analytics Events**
```typescript
// Track key events
const trackBookingCompleted = (booking: Booking) => {
  analytics.track('booking_completed', {
    hotel_id: booking.hotelId,
    total_price: booking.totalPrice,
    guests: booking.guests,
    payment_method: booking.paymentMethod,
  });
};

// Track errors
const trackError = (error: Error, context: string) => {
  analytics.track('error', {
    message: error.message,
    context,
    stack: error.stack,
  });
};
```

**Performance Monitoring**
```typescript
// Track screen load times
const trackScreenLoad = (screenName: string, duration: number) => {
  analytics.track('screen_load', {
    screen: screenName,
    duration_ms: duration,
  });
};

// Track API performance
const trackAPICall = (endpoint: string, duration: number) => {
  analytics.track('api_call', {
    endpoint,
    duration_ms: duration,
  });
};
```

### Documentation Architecture

**Code Documentation**
```typescript
/**
 * Hook para buscar detalhes de um hotel
 * 
 * @param id - ID do hotel
 * @param options - Opções da query
 * @returns Query com hotel e loading state
 * 
 * @example
 * const { data: hotel, isLoading } = useHotel('123');
 */
export function useHotel(id: string, options?: UseQueryOptions) {
  return useQuery({
    queryKey: ['hotel', id],
    queryFn: () => hotelGateway.findById(id),
    ...options,
  });
}
```

### Technical Design Template

```markdown
# Technical Design Document: [Feature Name]

## 1. Overview
**Feature**: [Brief description]
**Stakeholders**: [Product, Engineering, Design]
**Target Date**: [Date]

## 2. Requirements
### Functional Requirements
- FR-001: [Description]
- FR-002: [Description]

### Non-Functional Requirements
- Performance: [Metrics]
- Security: [Requirements]
- Accessibility: [Requirements]

## 3. System Architecture

### Component Hierarchy
```
[ASCII tree of components]
```

### State Management
- Local state: [What and where]
- Global state: [Contexts needed]
- Server state: [React Query hooks]

### Navigation Flow
```
[Flow diagram of screens]
```

## 4. API Design

### Endpoints
```typescript
POST /api/[resource]
GET /api/[resource]/:id
PATCH /api/[resource]/:id
DELETE /api/[resource]/:id
```

### Data Models
```typescript
interface [Model] {
  id: string;
  // Fields
}
```

## 5. Implementation Strategy

### Phase 1: Foundation
- [ ] Setup models
- [ ] Create routes
- [ ] Implement hooks

### Phase 2: UI Components
- [ ] Build screens
- [ ] Create components
- [ ] Integrate APIs

### Phase 3: Polish
- [ ] Add animations
- [ ] Error handling
- [ ] Loading states

## 6. Testing Strategy
- Unit tests: [What to test]
- Integration tests: [What to test]
- E2E tests: [What to test]

## 7. Security Considerations
- [ ] Data encryption
- [ ] Input validation
- [ ] API security

## 8. Performance Considerations
- [ ] Code splitting
- [ ] Image optimization
- [ ] Lazy loading

## 9. Migration Strategy
- [ ] Backward compatibility
- [ ] Data migration
- [ ] Feature flags

## 10. Rollback Plan
- [ ] Database rollback
- [ ] App rollback
- [ ] Feature disable

## 11. Monitoring & Metrics
- Key metrics to track
- Alerts to configure
- Dashboards to create

## 12. Appendix
### A. API Contract
[Full API specification]

### B. Component Props
[All component interfaces]

### C. State Schema
[Context state shapes]
```

---

## Referências Úteis

- [React Native Architecture Patterns](https://reactnative.dev/docs/architecture)
- [Expo Router Documentation](https://docs.expo.dev/router/introduction/)
- [TanStack Query Architecture](https://tanstack.com/query/latest/docs/react/overview)
- [Clean Architecture React Native](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
