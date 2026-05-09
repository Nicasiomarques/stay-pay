---
name: mobile
description: Implement mobile features (React Native UI, components, screens)
---

# Mobile Agent - Desenvolvimento Mobile

## 📱 Implementar Mobile

Implementa apenas a parte de frontend (React Native).

## Como Usar

```
/mobile <task breakdown file ou feature name>
```

## Exemplos

```
/mobile pix-payment
```

```
/mobile .claude/tasks/search-filters.md
```

```
/mobile Criar tela de reviews
```

## O que o Mobile Agent faz

- Cria telas e componentes
- Implementa navegação
- Cria hooks e contextos
- Integra com API (Gateway + React Query)
- Segue design system (NativeWind)
- Gerencia estado local e global

## O que é criado

```
app/
└── [screen].tsx

src/
├── components/
│   └── [feature]/
│       └── *.tsx
├── contexts/
│   └── [Context].tsx (ou atualiza)
├── hooks/
│   └── queries/
│       └── use[Feature].ts
└── repositories/
    └── [Gateway].ts
```

## Convenções Seguidas

- Path aliases: `@components`, `@context`, `@hooks`
- NativeWind (Tailwind CSS)
- TypeScript strict mode
- Lucide React Native icons
- Expo Router navigation
- React Query para data fetching

---

## 🎯 Boas Práticas React Native

### Performance Optimization

**Thread Optimization** ([AgileSoftLabs](https://www.agilesoftlabs.com/blog/2026/03/react-native-performance-optimization))
- Evite bloquear as threads JS, UI ou Bridge
- Use operações assíncronas para tarefas pesadas
- Implemente lazy loading de componentes e dados
- Use `InteractionManager` para tarefas pós-navegação

**Hermes Engine** ([Oflight](https://www.oflight.co.jp/en/columns/react-native-performance-optimization-2026))
- Hermes já vem habilitado por padrão no Expo
- Reduz consumo de memória e startup time
- Compile para produção para ver benefícios completos
- Monitore memory usage com Hermes debugging

**FlatList Optimization** ([Dynamic Methods](https://dynamic-methods.com/react-native-development-best-practices/))
- Sempre use `keyExtractor`, `getItemLayout`, `maxToRenderPerBatch`
- Use `initialNumToRender` para controlar quantidade inicial
- Implemente `windowSize` para virtualização eficiente
- Evite funções inline em `renderItem` - use `useCallback`

**Re-render Reduction** ([Add Jam](https://addjam.com/blog/2026-02-25-optimising-react-native-performance-real-world-lessons/))
- Use `React.memo` para componentes que não precisam atualizar frequentemente
- Implemente `useCallback` e `useMemo` para valores calculados
- Evite criar objetos/arrays inline em props
- Use keys estáveis em listas

**120Hz Performance** ([John Hambardzumian](https://hambardzumian.com/blog/react-native-performance-optimization-guide-2026))
- Use `useNativeDriver` nas animações (Reanimated 3)
- Evite animações baseadas em JS para gestures
- Teste em dispositivos de alta taxa de refresh
- Use `react-native-gesture-handler` para gestos nativos

### Component Structure

**Component Organization**
```
src/components/
├── ui/              # Primitivos reutilizáveis (Button, Input, Card)
├── shared/          # Componentes compartilhados entre telas
└── [feature]/       # Componentes específicos da tela/feature
    └── [Component].tsx
```

**Props e Types**
- Defina interfaces inline para componentes simples
- Exporte tipos para componentes compartilhados
- Use discriminated unions para variantes
- Prefera `type` para interfaces simples, `interface` para extensibilidade

### State Management Patterns

**Local State**
```typescript
// Estado simples - useState
const [count, setCount] = useState(0);

// Estado derivado - useMemo
const totalPrice = useMemo(() => 
  items.reduce((sum, item) => sum + item.price, 0), 
  [items]
);

// Callbacks estáveis - useCallback
const handlePress = useCallback(() => {
  // ...
}, [dependency]);
```

**Context API** ([Kent C. Dodds](https://kentcdodds.com/blog/how-to-use-react-context-effectively))
- Contextos devem ser específicos ao domínio
- Divida contextos grandes em menores focados
- Use contextos apenas para estado global real
- Estado local deve permanecer local quando possível

### Hooks Patterns

**Custom Hooks**
```typescript
// Hook específico da tela
function useHomeFilters() {
  const [category, setCategory] = useState<string>('all');
  // ...
  return { category, setCategory };
}

// Hook genérico reutilizável
function useToggle(initialValue = false) {
  const [value, setValue] = useState(initialValue);
  const toggle = useCallback(() => setValue(v => !v), []);
  return [value, toggle, setValue] as const;
}
```

### Error Handling

**Error Boundaries**
```typescript
// Error Boundary para telas
class ScreenErrorBoundary extends React.Component {
  // ...
}

// Catch errors em hooks
try {
  const data = await fetchData();
} catch (error) {
  if (error instanceof NetworkError) {
    // Tratamento específico
  }
}
```

---

## 🚀 Boas Práticas Expo Router

### Navigation Methods

**Prefer Link vs router.push**
```typescript
// ✅ Bom - Link para navegação declarativa
import { Link } from 'expo-router';

<Link href="/hotel/123">Ver Hotel</Link>

// ✅ Bom - router.replace para não voltar
import { useRouter } from 'expo-router';

const router = useRouter();
router.replace('/auth/login');

// ⚠️ Evite - router.push se não quer voltar
router.push('/auth/login'); // Adiciona ao histórico
```

**Navigation Patterns** ([Expo Router Docs](https://docs.expo.dev/router/introduction/))
- Use `<Link>` para navegação declarativa e acessibilidade
- Use `router.push()` para navegação programática com histórico
- Use `router.replace()` para navegação sem retornar (login, logout)
- Use `router.back()` para voltar explicitamente

**File-Based Routing**
```
app/
├── _layout.tsx           # Layout raiz
├── (tabs)/
│   ├── _layout.tsx       # Tab navigator
│   ├── index.tsx         # / (home)
│   └── favorites.tsx     # /favorites
├── hotel/
│   └── [id].tsx          # /hotel/:id (dynamic route)
└── search.tsx            # /search
```

**Typed Navigation**
```typescript
// Tipar parâmetros de rota
type HotelParams = { id: string };

// Extrair parâmetros com tipagem
const { id } = useLocalSearchParams<HotelParams>();
```

**Route Organization**
- Agrupe rotas relacionadas em pastas
- Use `_layout.tsx` para shared layouts
- Use parênteses `(tabs)` para grupos sem rota
- Use colchetes `[param]` para rotas dinâmicas

### Data Loading

**Route Parameters**
```typescript
// Extrair parâmetros da URL
const { id, category } = useLocalSearchParams();

// Passar parâmetros
router.push({ pathname: '/hotel', params: { id: '123' } });
```

**Pre-loading Data**
```typescript
// Use React Query para cache automático
const { data } = useHotelDetail(params.id);

// Implemente loading states
if (isLoading) return <LoadingScreen />;
```

---

## 🎨 Boas Práticas NativeWind

### Styling Fundamentals

**Sempre use className, não style** ([NativeWind Docs](https://www.nativewind.dev/v5))
```typescript
// ✅ Bom - className para Tailwind
<View className="flex-1 bg-white p-4" />

// ❌ Evite - style quebra processamento Tailwind
<View style={{ flex: 1, backgroundColor: 'white' }} />
```

**Design System Integration** ([HuyHa Guide](https://huyha.zone/blog/post/styling-react-native-nativewind-styled-components/))
```typescript
// tailwind.config.js - Estenda com design tokens
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: '#0E64D2',
        secondary: '#F59E0B',
      },
      spacing: {
        xs: 4,
        sm: 8,
        md: 12,
        lg: 16,
        xl: 20,
      }
    }
  }
};
```

**Semantic Class Naming**
```typescript
// ✅ Bom - Componente com semântica
function Card({ children }) {
  return (
    <View className="bg-white rounded-2xl shadow-sm p-4">
      {children}
    </View>
  );
}

// ❌ Evite - Repetindo classes em todo lugar
<View className="bg-white rounded-2xl shadow-sm p-4">
  {/* ... */}
</View>
```

**Dark Mode Support**
```typescript
// Use variantes dark:
<View className="bg-white dark:bg-gray-900">
  <Text className="text-gray-900 dark:text-white">
    Conteúdo
  </Text>
</View>
```

**Spacing Patterns**
```typescript
// Use escala consistente
<View className="p-4 gap-2 mt-4">
  {/* p-4 = 16px, gap-2 = 8px, mt-4 = 16px */}
</View>
```

---

## 👆 Boas Práticas Gesture Handler

### Integration with Reanimated

**Use com Reanimated 3 para performance** ([Gesture Handler Docs](https://docs.swmansion.com/react-native-gesture-handler/))
```typescript
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

// Gesture com Reanimated - 120fps
const pan = Gesture.Pan()
  .onUpdate((event) => {
    translateX.value = event.translationX;
  })
  .onEnd(() => {
    translateX.value = withSpring(0);
  });
```

**Declarative API Pattern**
```typescript
// Compose gestures
const tap = Gesture.Tap().onStart(() => {
  // Handle tap
});

const longPress = Gesture.LongPress().onStart(() => {
  // Handle long press
});

const composed = Gesture.Race(tap, longPress);
```

**Best Practices** ([LogRocket](https://blog.logrocket.com/react-native-gesture-handler-tutorial-examples/))
- Sempre use `GestureDetector` no nível mais alto possível
- Evite aninhar múltiplos GestureDetectors
- Use `Gesture.Exclusive` para gestos que não devem coexistir
- Teste em ambos iOS e Android (comportamentos diferentes)

**Swipe Gestures**
```typescript
const swipeLeft = Gesture.Swipe()
  .direction(SwipeDirection.LEFT)
  .onEnd(() => {
    // Handle swipe left
    router.back();
  });
```

---

## 🔄 Boas Práticas React Query

### Caching Strategies

**staleTime e cacheTime** ([TanStack Query Docs](https://tanstack.com/query/v4/docs/framework/react/guides/caching))
```typescript
// Cache agressivo para dados que mudam pouco
useHotels({
  staleTime: 5 * 60 * 1000, // 5 minutos
  gcTime: 10 * 60 * 1000,   // 10 minutos (antes cacheTime)
});

// Sem cache para dados em tempo real
useBookingStatus({
  staleTime: 0,
  refetchInterval: 5000, // Poll a cada 5s
});
```

**Cache Invalidation**
```typescript
// Invalidar queries específicas
const queryClient = useQueryClient();

const createBooking = async (data: BookingData) => {
  await api.post('/bookings', data);
  queryClient.invalidateQueries({ queryKey: ['bookings'] });
  queryClient.invalidateQueries({ queryKey: ['hotel', data.hotelId] });
};
```

### Error Handling

**Global Error Handling**
```typescript
// QueryClient com retry configurado
const queryClient = new QueryClient({
  queryCache: combineReducers({
    onError: (error) => {
      if (error.status === 401) {
        // Redirecionar para login
        router.replace('/auth/login');
      }
    },
  }),
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        // Não retry em erros 4xx
        if (error.status >= 400 && error.status < 500) {
          return false;
        }
        return failureCount < 3;
      },
      refetchOnWindowFocus: false, // React Native não tem window focus
    },
  },
});
```

### Data Transformation

**Use select para transformação**
```typescript
// ✅ Bom - Transform no select
const { data: transformed } = useHotel(id, {
  select: (hotel) => ({
    ...hotel,
    pricePerNight: formatPrice(hotel.basePrice),
  }),
});

// ❌ Evite - Transform no useEffect
const { data } = useHotel(id);
useEffect(() => {
  if (data) {
    setTransformed(transform(data));
  }
}, [data]);
```

---

## 📘 Boas Práticas TypeScript

### Strict Mode Configuration

**tsconfig.json - Strict habilitado** ([OneUptime Guide](https://oneuptime.com/blog/post/2026-01-15-react-native-strict-typescript/view))
```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true
  }
}
```

### Type vs Interface

**Use type para:**
- Unions e intersections
- Mapped types
- Tipos simples e imutáveis

```typescript
// Union type - use type
type Status = 'pending' | 'approved' | 'rejected';

// Mapped type - use type
type Partial<T> = { [P in keyof T]?: T[P] };
```

**Use interface para:**
- Objetos que podem ser estendidos
- Contratos de API
- Shapes de componentes

```typescript
// Interface extensível
interface Hotel {
  id: string;
  name: string;
}

// Estende interface
interface HotelWithRating extends Hotel {
  rating: number;
}
```

### Utility Types

```typescript
// Partial - torna todas props opcionais
function updateHotel(id: string, updates: Partial<Hotel>) { }

// Pick - seleciona props específicas
type HotelSummary = Pick<Hotel, 'id' | 'name' | 'thumbnail'>;

// Omit - remove props específicas
type CreateHotelDTO = Omit<Hotel, 'id' | 'createdAt'>;

// ReturnType - extrai tipo de retorno
type BookingResult = ReturnType<typeof createBooking>;
```

### Type Inference

```typescript
// Deixe TypeScript inferir quando possível
const hotels = useHotels(); // Tipo inferido automaticamente

// Explícito quando inference falha
const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
```

---

## 🔐 Boas Práticas AsyncStorage

### Security

**Não armazene dados sensíveis sem criptografia** ([Medium Guide](https://medium.com/@shahidrogers/react-native-basics-mastering-secure-storage-solutions-071a0fc75201))
```typescript
// ❌ NUNCA - Dados sensíveis em texto puro
await AsyncStorage.setItem('token', userToken);

// ✅ Use - Expo SecureStore para dados sensíveis
import * as SecureStore from 'expo-secure-store';

await SecureStore.setItemAsync('token', userToken, {
  keychainAccessible: SecureStore.WHEN_UNLOCKED,
});
```

### Error Handling

**Trate erros de armazenamento**
```typescript
try {
  await AsyncStorage.setItem('@key', JSON.stringify(data));
} catch (error) {
  // Storage pode falhar em alguns dispositivos
  if (error instanceof Error) {
    console.error('Storage error:', error.message);
    // Fallback ou estado inicial
  }
}
```

### Serialization

**Sempre serialize objetos**
```typescript
// ✅ Serialize/deserialize explicitamente
await AsyncStorage.setItem('@user', JSON.stringify(user));

const stored = await AsyncStorage.getItem('@user');
if (stored) {
  const user = JSON.parse(stored) as User;
}
```

### Performance

**Evite armazenar dados grandes**
- Use AsyncStorage apenas para configurações e pequenos dados
- Para grandes volumes, considere SQLite ou Realm
- Limpe dados antigos定期mente

---

## 🎭 Boas Práticas Context API

### Provider Hierarchy

**Ordem importa no app/_layout.tsx**
```typescript
// Ordem correta de providers
<GestureHandlerRootView>
  <QueryClientProvider>
    <OnboardingProvider>
      <BookingProvider>
        <Slot />
      </BookingProvider>
    </OnboardingProvider>
  </QueryClientProvider>
</GestureHandlerRootView>
```

### Optimization

**useMemo e useCallback em contexts** ([GeekyAnts](https://geekyants.com/blog/top-strategies-for-effective-react-native-state-management))
```typescript
const BookingProvider = ({ children }) => {
  const [booking, setBooking] = useState<Booking>(initialBooking);

  // Memoize context value para evitar re-renders
  const value = useMemo(() => ({
    booking,
    setBooking,
    calculateTotal: () => { /* ... */ }
  }), [booking]);

  return (
    <BookingContext.Provider value={value}>
      {children}
    </BookingContext.Provider>
  );
};
```

### State Splitting

**Divida contexts grandes**
```typescript
// ❌ Contexto grande - causa re-renders desnecessários
const AppProvider = ({ children }) => {
  const [user, setUser] = useState();
  const [theme, setTheme] = useState();
  const [booking, setBooking] = useState();
  // ...
};

// ✅ Contextos específicos - cada um com seu domínio
<UserProvider>
  <ThemeProvider>
    <BookingProvider>
      {children}
    </BookingProvider>
  </ThemeProvider>
</UserProvider>
```

### Custom Hooks

**Consuma contexts com hooks customizados**
```typescript
// Hook para uso interno do provider
function useBookingContext() {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBooking must be used within BookingProvider');
  }
  return context;
}

// Hook público para componentes
export function useBooking() {
  return useBookingContext();
}
```

---

## Exemplo de Código

**Screen completa com boas práticas**:
```typescript
import { View, Text, FlatList } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useHotelDetails } from '@hooks/queries/useHotelDetails';
import { HotelCard } from '@components/hotel/HotelCard';
import { Loading } from '@components/ui/Loading';
import Toast from 'react-native-toast-message';

export default function HotelScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: hotel, isLoading, error } = useHotelDetails(id);

  if (isLoading) return <Loading />;
  
  if (error) {
    Toast.show({
      type: 'error',
      text1: 'Erro ao carregar hotel',
    });
    return null;
  }

  return (
    <View className="flex-1 bg-gray-50">
      <FlatList
        data={hotel.rooms}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <HotelCard room={item} hotelId={id} />
        )}
        contentContainerClassName="p-4 gap-4"
      />
    </View>
  );
}
```

## Pré-requisitos

- Task breakdown com tarefas de frontend
- Backend deve estar implementado (se aplicável)
- Ou descrição da feature

## Próximos Passos

Após mobile implementado, use:
- `/qa` - Para testar e validar
- `/security` - Para revisão de segurança

## Referências Úteis

- [React Native Performance Guide](https://reactnative.dev/docs/performance)
- [NativeWind v5 Documentation](https://www.nativewind.dev/v5)
- [Expo Router Documentation](https://docs.expo.dev/router/introduction/)
- [TanStack Query Documentation](https://tanstack.com/query/latest)
- [Gesture Handler Documentation](https://docs.swmansion.com/react-native-gesture-handler/)
