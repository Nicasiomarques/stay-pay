# StayGo – Development Guide (Todas as Tecnologias)

Guia de desenvolvimento que descreve todas as tecnologias do projeto, configuração e uso no StayGo.

**Stack:** React Native 0.81 | Expo SDK 54 | TypeScript 5.9 | NativeWind 4 | React Query 5 | Expo Router 6

---

## Índice

1. [Visão geral da stack](#1-visão-geral-da-stack)
2. [React Native e Expo](#2-react-native-e-expo)
3. [TypeScript](#3-typescript)
4. [Expo Router (navegação)](#4-expo-router-navegação)
5. [NativeWind e Tailwind CSS](#5-nativewind-e-tailwind-css)
6. [React Query (TanStack Query)](#6-react-query-tanstack-query)
7. [React Context (estado cliente)](#7-react-context-estado-cliente)
8. [HTTP Client e API](#8-http-client-e-api)
9. [MirageJS (mock API)](#9-miragejs-mock-api)
10. [AsyncStorage e armazenamento](#10-asyncstorage-e-armazenamento)
11. [Lucide React Native (ícones)](#11-lucide-react-native-ícones)
12. [Lottie (animações)](#12-lottie-animações)
13. [React Native Reanimated e Gesture Handler](#13-react-native-reanimated-e-gesture-handler)
14. [Componentes Expo (Blur, Gradient, Haptics, etc.)](#14-componentes-expo-blur-gradient-haptics-etc)
15. [Toast e feedback](#15-toast-e-feedback)
16. [Ficheiros de configuração](#16-ficheiros-de-configuração)
17. [Aliases e imports](#17-aliases-e-imports)
18. [Comandos e fluxo de desenvolvimento](#18-comandos-e-fluxo-de-desenvolvimento)

---

## 1. Visão geral da stack

| Tecnologia | Versão | Ficheiro(s) principal(is) | Uso no StayGo |
|------------|--------|---------------------------|---------------|
| React Native | 0.81.5 | - | Base da UI nativa |
| Expo | ~54.0.25 | app.json | Build, plugins, assets |
| TypeScript | ~5.9.2 | tsconfig.json | Tipagem em todo o projeto |
| Expo Router | ~6.0.15 | app/**/*.tsx | Rotas baseadas em ficheiros |
| NativeWind | ^4.2.1 | tailwind.config.js, global.css | Estilos com className |
| Tailwind CSS | ^3.3.2 | tailwind.config.js | Tokens (cores, espaços, etc.) |
| React Query | ^5.90.10 | src/config/queryClient.ts | Cache e fetching |
| React Context | - | src/contexts/ | Booking, Onboarding |
| MirageJS | ^0.1.48 | src/mocks/ | API mock em desenvolvimento |
| AsyncStorage | ^2.2.0 | src/hooks, src/services | Persistência local |
| Lucide React Native | ^0.554.0 | Componentes | Ícones |
| Lottie | ~7.3.1 | assets/lottie/ | Animações JSON |
| Reanimated | ^4.1.5 | babel.config.js | Animações performantes |
| Gesture Handler | ~2.28.0 | app/_layout.tsx | Gestos e bottom sheets |
| React Native Screens | ~4.16.0 | Expo Router dependency | Navegação nativa |
| Safe Area Context | ~5.6.0 | Telas | Áreas seguras iOS/Android |
| Toast Message | ^2.3.3 | app/_layout.tsx | Notificações in-app |
| Expo Blur / Linear Gradient / Haptics | - | Componentes | Efeitos e feedback |

---

## 2. React Native e Expo

### O que é

- **React Native:** Framework para apps nativas (iOS/Android) com JavaScript/TypeScript e componentes nativos.
- **Expo:** Camada em cima do React Native que fornece SDK, ferramentas (Expo CLI), serviços (build, OTA) e módulos nativos (câmera, haptics, etc.).

### Versões no projeto

- `react-native`: 0.81.5  
- `expo`: ~54.0.25  
- `react`: 19.1.0  

### Configuração relevante

- **app.json:** Nome, slug, scheme, ícones, splash, `newArchEnabled: true`, configurações iOS/Android/Web.
- **Entry point:** `package.json` → `"main": "expo-router/entry"` (Expo Router é o ponto de entrada).

### Uso no projeto

- Todas as telas e componentes de UI usam componentes do React Native (`View`, `Text`, `Pressable`, `FlatList`, `Image`, `ScrollView`, etc.).
- Módulos Expo são usados onde necessário: `expo-haptics`, `expo-blur`, `expo-linear-gradient`, `expo-constants`, `expo-linking`, `expo-status-bar`.

### Comandos úteis

```bash
npm start          # Servidor de desenvolvimento
npm run ios        # Abre no simulador iOS
npm run android    # Abre no emulador Android
npm run web        # Abre no browser (Expo Web)
npx expo-doctor    # Verificar compatibilidade de dependências
```

### Documentação

- [React Native](https://reactnative.dev/docs/getting-started)  
- [Expo](https://docs.expo.dev/)

---

## 3. TypeScript

### O que é

Linguagem tipada que compila para JavaScript. No StayGo é usada em todo o código (app, src).

### Versão

- `typescript`: ~5.9.2  

### Configuração: tsconfig.json

- `extends: "expo/tsconfig.base"`  
- `strict: true`  
- `baseUrl: "."`  
- **paths:** aliases `@/*`, `@components`, `@hooks`, `@context`, `@types`, `@lib`, `@utils`, `@theme`, `@screens`.

### Onde estão os tipos

- **Domínio:** `src/types/` (hotel, booking, filters, onboarding, promotions, etc.)
- **DTOs:** `src/types/dto/` (auth, bookings, hotels, etc.)
- Tipos inline em componentes quando são específicos da UI.

### Convenções no projeto

- Preferir `interface` para objetos e `type` para unions/intersections.
- Evitar `any`; usar `unknown` e narrowing quando o tipo não é conhecido.
- Props de componentes sempre tipadas (interface/type).

### Documentação

- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

---

## 4. Expo Router (navegação)

### O que é

Navegação baseada em ficheiros para Expo/React Native. Rotas são definidas pela estrutura de pastas em `app/`.

### Versão

- `expo-router`: ~6.0.15  

### Estrutura no projeto

```
app/
├── _layout.tsx          # Layout raiz (providers, Stack)
├── index.tsx           # Redirect/entrada
├── (tabs)/             # Grupo de tabs
│   ├── _layout.tsx     # Tab bar
│   ├── index.tsx       # Home
│   ├── favorites.tsx
│   ├── bookings.tsx
│   └── profile.tsx
├── onboarding/
│   └── index.tsx
├── hotel/
│   └── [id].tsx        # Rota dinâmica
├── booking/
│   └── [id].tsx
├── search.tsx
├── calendar.tsx
├── booking-review.tsx
├── payment.tsx
└── confirmation.tsx
```

### Uso no código

- **Navegar:** `import { useRouter } from 'expo-router';` → `router.push('/hotel/123')`, `router.replace()`, `router.back()`.
- **Params:** `import { useLocalSearchParams } from 'expo-router';` → `const { id } = useLocalSearchParams<{ id: string }>();`
- **Layout:** Stack com `screenOptions` (header, animação) em `_layout.tsx`.

### Configuração

- **app.json** → `plugins: ["expo-router"]`.
- Layout raiz envolve a app em `GestureHandlerRootView`, `QueryClientProvider`, `OnboardingProvider`, `BookingProvider`, `Stack`, `Toast`.

### Documentação

- [Expo Router](https://docs.expo.dev/router/introduction/)

---

## 5. NativeWind e Tailwind CSS

### O que é

- **Tailwind CSS:** Utility-first CSS (classes como `flex-1`, `bg-primary`, `rounded-xl`).
- **NativeWind:** Implementação de Tailwind para React Native; usa a prop `className` nos componentes RN.

### Versões

- `nativewind`: ^4.2.1  
- `tailwindcss`: ^3.3.2  

### Ficheiros de configuração

- **global.css:** `@tailwind base; @tailwind components; @tailwind utilities;` (importado em `app/_layout.tsx`).
- **tailwind.config.js:**  
  - `presets: [require('nativewind/preset')]`  
  - `content`: `./App.*`, `./app/**/*`, `./src/**/*`  
  - **theme.extend:** cores (primary, secondary, gray, success, warning, error), fontFamily, fontSize, spacing, borderRadius.
- **metro.config.js:** `withNativeWind(config, { input: './global.css' })`.

### Uso no projeto

- Estilos aplicados via `className` em componentes React Native compatíveis (View, Text, Pressable, etc.).
- Cores de marca: `primary` (#0E64D2), `secondary`, `gray`, etc.
- Padrões: `rounded-2xl`, `rounded-xl`, `shadow-sm`, `shadow-xl`, `p-4`, `flex-1`.

### Regras importantes (NativeWind v4)

- Preferir classes estáticas; evitar construir classes com template literals dinâmicos (ex.: `` `bg-${color}-500` `` não funciona).
- Para condicionais: usar classes completas (ex.: `isActive ? 'bg-primary-500' : 'bg-gray-200'`) ou bibliotecas como `clsx`.

### Documentação

- [NativeWind](https://www.nativewind.dev/)  
- [Tailwind CSS](https://tailwindcss.com/docs)

---

## 6. React Query (TanStack Query)

### O que é

Biblioteca para estado assíncrono: fetching, cache, refetch, mutations e estados de loading/error.

### Versão

- `@tanstack/react-query`: ^5.90.10  

### Configuração: src/config/queryClient.ts

- **QueryClient** com `defaultOptions`:
  - Queries: `staleTime` 5 min, `gcTime` 10 min, `retry: 1`, `refetchOnReconnect: true`, `refetchOnWindowFocus: false`, handlers de erro (401, 403, 404, 5xx, rede).
  - Mutations: `retry: 0`, handler de erro de rede.
- **queryKeys:** factory centralizada para hotels, destinations, bookings, favorites, auth, promotions, profile, notifications, reviews.

### Onde é usado

- **Hooks de dados:** `src/hooks/queries/` (useHotels, useHotelById, useBookings, useFavorites, useAuth, useDestinations, usePromotions, useProfile, useNotifications, useReviews, usePayments).
- **Providers:** `QueryClientProvider` no layout raiz com `queryClient` exportado de `src/config/queryClient.ts`.

### Padrões no projeto

- Queries: `queryKey` da factory, `queryFn` que chama o gateway (que usa o httpClient e mappers).
- Mutations: invalidar queries relacionadas em `onSuccess`/`onSettled`; feedback com toast.
- Loading/erro: `isPending`, `isFetching`, `isError`, `error` nos componentes.

### Documentação

- [TanStack Query (React Query)](https://tanstack.com/query/latest/docs/framework/react/overview)

---

## 7. React Context (estado cliente)

### O que é

API do React para estado global sem servidor (fluxo de reserva, onboarding).

### Contextos no projeto

- **BookingContext** (`src/contexts/BookingContext.tsx`): hotel e quarto selecionados, check-in/check-out, hóspedes, local de pesquisa, método de pagamento; helpers como `calculateTotal()`, `getNights()`, `resetBooking()`.
- **OnboardingContext** (`src/contexts/OnboardingContext.tsx`): estado do onboarding e preferências iniciais.

### Uso

- `import { useBooking } from '@/contexts';` (ou path equivalente).
- Provider no layout raiz: `BookingProvider` e `OnboardingProvider` envolvem as rotas.

### Boas práticas (respeitadas no projeto)

- Estado de servidor → React Query; estado de fluxo/UI global → Context.
- Valor do Context estável com `useMemo`; funções com `useCallback` para evitar re-renders desnecessários.

---

## 8. HTTP Client e API

### O que é

Camada de HTTP reutilizável com base URL, token, interceptors e timeout.

### Ficheiro principal

- **src/lib/httpClient.ts:** interface `IHttpClient` e implementação `FetchHttpClient` (fetch nativo).

### Funcionalidades

- Métodos: `get`, `post`, `patch`, `put`, `delete`.
- `setBaseURL`, `setAuthToken`.
- Interceptors: request, response, error.
- Timeout e parsing de JSON.
- Tipo de resposta: `HttpResponse<T>`; erros: `HttpError`.

### Uso no projeto

- Gateways em `src/repositories/` recebem o cliente HTTP (via `src/config/dependencies.ts` ou equivalente) e fazem as chamadas à API.
- Em desenvolvimento a base URL aponta para o MirageJS (ex.: `/api`); o mock intercepta esses pedidos.

### Documentação

- Uso de fetch em React Native: [MDN Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)

---

## 9. MirageJS (mock API)

### O que é

Servidor mock em memória que intercepta pedidos HTTP no cliente. Usado em desenvolvimento para simular backend.

### Versão

- `miragejs`: ^0.1.48  
- DevDependencies: `pretender`, `route-recognizer`, `faker` (para seeds).

### Inicialização

- **index.ts / app/_layout.tsx:** Em `__DEV__`, chama `makeServer({ environment: 'development' })`.
- **src/mocks/server.ts:** `createServer` com `models`, `factories`, `seeds`, `routes`; namespace `api`; timing ~400 ms; passthrough para URLs externas (ex.: Unsplash).

### Estrutura em src/mocks/

- **server.ts:** Configuração do servidor e registo de rotas.
- **models.ts**, **types.ts:** Modelos e tipos Mirage.
- **factories.ts:** Geração de dados.
- **seeds.ts:** Dados iniciais.
- **routes/:** auth, bookings, hotels, profile, favorites, reviews, payments, notifications, promotions.

### Endpoints simulados (exemplos)

- Hotels: GET/POST/GET :id, featured, popular, availability, search.
- Auth: login, register, user.
- Bookings: list, create, get :id, cancel.
- Favorites: list, add, remove.
- Destinations, promotions, profile, notifications, reviews, payments.

### Uso no desenvolvimento

- O httpClient usa base URL que aponta para o mesmo origin; Mirage intercepta pedidos para `/api/*` durante o desenvolvimento.

### Documentação

- [Mirage JS](https://miragejs.com/)

---

## 10. AsyncStorage e armazenamento

### O que é

API key-value assíncrona para persistência local (React Native). No StayGo é usada para preferências e dados não sensíveis.

### Versão

- `@react-native-async-storage/async-storage`: ^2.2.0  

### Onde é usado

- Preferências de onboarding, estado “já viu onboarding”.
- Favoritos locais (se aplicável).
- Auth: persistência de token/sessão (quando não se usa SecureStore para tokens).
- Serviços como `src/services/recentSearches.ts`.

### Boas práticas

- Dados sensíveis (tokens, dados de pagamento) → `expo-secure-store` (ou equivalente), não AsyncStorage.
- Operações são assíncronas; usar async/await ou callbacks.

### Documentação

- [React Native AsyncStorage](https://react-native-async-storage.github.io/async-storage/)

---

## 11. Lucide React Native (ícones)

### O que é

Biblioteca de ícones SVG para React Native, alinhada com Lucide (web).

### Versão

- `lucide-react-native`: ^0.554.0  

### Uso no projeto

- Import: `import { Heart, Star, MapPin, ChevronRight } from 'lucide-react-native';`
- Props comuns: `size`, `color`, `strokeWidth`; alguns ícones suportam `fill` (ex.: coração favorito).

### Convenção

- Ícones usados de forma consistente em cards, listas, botões e headers em todo o projeto.

### Documentação

- [Lucide Icons](https://lucide.dev/) (mesma família; variante React Native no npm)

---

## 12. Lottie (animações)

### O que é

Reprodução de animações exportadas em JSON (Adobe After Effects / Bodymovin).

### Versão

- `lottie-react-native`: ~7.3.1  

### Uso no projeto

- Ficheiros em `assets/lottie/` (ex.: `hotel-building.json`).
- Componente: `import LottieView from 'lottie-react-native';` → `<LottieView source={require('@/assets/lottie/...')} autoPlay loop />`.

### Casos de uso

- Empty states, loading, ilustrações em onboarding ou confirmação.

### Documentação

- [Lottie React Native](https://github.com/lottie-react-native/lottie-react-native)

---

## 13. React Native Reanimated e Gesture Handler

### O que é

- **Reanimated:** Animações no thread nativo (60/120 fps), worklets.
- **Gesture Handler:** Reconhecimento de gestos (tap, pan, pinch) e integração com bottom sheets e navegação.

### Versões

- `react-native-reanimated`: ^4.1.5  
- `react-native-gesture-handler`: ~2.28.0  
- `react-native-worklets`: 0.5.1 (usado pelo Reanimated)

### Configuração

- **babel.config.js:** Incluir `'react-native-reanimated/plugin'` (deve ser o último plugin).
- **Layout raiz:** App envolvida em `GestureHandlerRootView` (já em `app/_layout.tsx`).

### Uso no projeto

- Navegação (Expo Router) e bottom sheets (ex.: filtros) dependem do Gesture Handler.
- Animações de transição e micro-interações podem usar Reanimated (API como `useAnimatedStyle`, `withSpring`, etc.).

### Documentação

- [Reanimated](https://docs.swmansion.com/react-native-reanimated/)  
- [Gesture Handler](https://docs.swmansion.com/react-native-gesture-handler/)

---

## 14. Componentes Expo (Blur, Gradient, Haptics, etc.)

### Pacotes usados

- **expo-blur:** `BlurView` para efeitos de desfoque.
- **expo-linear-gradient:** `LinearGradient` para fundos ou botões em gradiente.
- **expo-haptics:** Feedback tátil (`triggerAsync`: light, medium, heavy).
- **expo-constants:** Constantes do ambiente (Expo).
- **expo-linking:** Abrir URLs e deep links.
- **expo-status-bar:** `StatusBar` (estilo, visibilidade).

### Uso no projeto

- **Haptics:** `src/utils/haptics.ts` (wrapper para feedback em toques importantes).
- **Blur / Gradient:** Em overlays, headers ou cards quando o design o exigir.
- **StatusBar:** Definido no layout ou em telas específicas.

### Documentação

- [Expo Blur](https://docs.expo.dev/versions/latest/sdk/blur-view/)  
- [Expo Linear Gradient](https://docs.expo.dev/versions/latest/sdk/linear-gradient/)  
- [Expo Haptics](https://docs.expo.dev/versions/latest/sdk/haptics/)

---

## 15. Toast e feedback

### Biblioteca

- `react-native-toast-message`: ^2.3.3  

### Uso

- Componente global: `<Toast />` no layout raiz.
- Utilitário: `src/utils/toast.ts` (ex.: `showToast.success()`, `showToast.error()`).
- React Query: handlers de erro em `queryClient` e em mutations chamam toast para erros de rede e HTTP.

### Padrão

- Sucesso: confirmação de ações (ex.: favorito, reserva).
- Erro: mensagens de rede, 401, 404, 5xx (globais ou por mutation).

### Documentação

- [React Native Toast Message](https://github.com/calintamas/react-native-toast-message)

---

## 16. Ficheiros de configuração

| Ficheiro | Função |
|----------|--------|
| **package.json** | Nome, versão, scripts, dependências. Entry: `expo-router/entry`. |
| **app.json** | Nome Expo, slug, scheme, ícones, splash, newArchEnabled, iOS/Android/Web. |
| **tsconfig.json** | Base Expo, strict, baseUrl, paths (aliases). |
| **babel.config.js** | preset `babel-preset-expo` (jsxImportSource: nativewind), module-resolver (aliases), plugin reanimated. |
| **tailwind.config.js** | preset NativeWind, content, theme.extend (cores, fontes, espaços, bordas). |
| **metro.config.js** | Config padrão Expo + `withNativeWind(config, { input: './global.css' })`. |
| **global.css** | Directivas Tailwind (base, components, utilities). |

---

## 17. Aliases e imports

Configurados em **tsconfig.json** e **babel.config.js** (module-resolver):

| Alias | Caminho |
|-------|--------|
| `@/*` | `./src/*` |
| `@components` | `./src/components` |
| `@hooks` | `./src/hooks` |
| `@context` / `@contexts` | `./src/contexts` |
| `@types` | `./src/types` |
| `@lib` | `./src/lib` |
| `@utils` | `./src/utils` |
| `@theme` | `./src/theme` |
| `@screens` | `./src/screens` (se existir) |

Exemplos:

```ts
import { Button } from '@/components/ui';
import { useBooking } from '@/contexts';
import { colors } from '@/theme/colors';
import { Hotel } from '@/types/hotel';
```

---

## 18. Comandos e fluxo de desenvolvimento

### Instalação

```bash
npm install
# ou
pnpm install
```

### Desenvolvimento

```bash
npm start
# Depois: i (iOS), a (Android), w (web)
npm run ios
npm run android
npm run web
```

### Verificação do projeto

```bash
npx expo-doctor
```

### Estrutura de pastas relevante

- **app/** – Rotas e layouts (Expo Router).
- **src/components/** – UI por feature (home-screen, onboarding, filters, shared, ui, skeletons, etc.).
- **src/contexts/** – BookingContext, OnboardingContext.
- **src/hooks/** – Hooks genéricos e em **queries/** os hooks de React Query.
- **src/repositories/** – Gateways (HTTP).
- **src/mappers/** – DTO → domínio.
- **src/mocks/** – MirageJS (server, routes, models, seeds).
- **src/types/** – Tipos e DTOs.
- **src/theme/** – Cores e tema.
- **src/utils/** – Formatters, haptics, toast, etc.
- **src/config/** – queryClient, constants, dependencies.
- **assets/** – Imagens, Lottie, ícones, splash.

---

## Referências rápidas

- **PRD e funcionalidades:** [docs/PRD.md](./PRD.md)  
- **Arquitetura:** [docs/ARCHITECTURE.md](./ARCHITECTURE.md)  
- **Camada de dados:** [docs/DATA-LAYER.md](./DATA-LAYER.md)  
- **Boas práticas:** [docs/DEVELOPMENT-GUIDELINES.md](./DEVELOPMENT-GUIDELINES.md)  
- **Design:** [Figma – StayGo Hotel Booking App UI](https://www.figma.com/design/HhhgjHUfiMTXW1zE8e7KDH/StayGo-Hotel-Booking-App-UI)
