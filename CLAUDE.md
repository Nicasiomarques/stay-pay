


# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

StayGo is a React Native Expo hotel booking application. The project is based on a Figma design available at https://www.figma.com/design/HhhgjHUfiMTXW1zE8e7KDH/StayGo-Hotel-Booking-App-UI.

## Development Commands

- **Install dependencies**: `npm install` or `pnpm install`
- **Start Expo dev server**: `npm start` or `pnpm start`
- **Run on iOS**: `npm run ios` or `pnpm ios`
- **Run on Android**: `npm run android` or `pnpm android`
- **Run on Web**: `npm run web` or `pnpm web`

## Technology Stack

- **Framework**: React Native with Expo SDK 54
- **Navigation**: Expo Router (file-based routing)
- **State Management**: React Context API (BookingContext, OnboardingContext)
- **Data Fetching**: React Query (@tanstack/react-query)
- **Styling**: NativeWind (Tailwind CSS for React Native)
- **Icons**: Lucide React Native
- **Storage**: AsyncStorage
- **Gestures**: React Native Gesture Handler
- **Animations**: Lottie React Native
- **Mock Server**: MirageJS (development only, auto-starts in `__DEV__`)

## Path Aliases

The project uses path aliases configured in both `babel.config.js` and `tsconfig.json`:

```ts
@/*          → ./src/*
@screens     → ./src/screens (deprecated, use app/ for routes)
@components  → ./src/components
@context     → ./src/contexts
@hooks       → ./src/hooks
@types       → ./src/types
@lib         → ./src/lib
@utils       → ./src/utils
@theme       → ./src/theme
```

Always use these aliases when importing. Example: `import { Button } from '@components/ui/Button'`

## Project Structure

```
├── app/                    # Expo Router screens (file-based routing)
│   ├── _layout.tsx        # Root layout with providers
│   ├── (tabs)/            # Tab navigator screens
│   │   ├── index.tsx      # Home screen
│   │   ├── favorites.tsx  # Favorites screen
│   │   ├── bookings.tsx   # Bookings screen
│   │   └── profile.tsx    # Profile screen
│   ├── onboarding/        # Onboarding screen
│   │   └── index.tsx
│   ├── hotel/[id].tsx     # Hotel detail screen
│   ├── search.tsx         # Search results
│   ├── calendar.tsx       # Date selection
│   ├── payment.tsx        # Payment screen
│   └── confirmation.tsx   # Booking confirmation
├── src/
│   ├── components/        # Componentes organizados por tela/feature
│   │   ├── ui/           # UI primitives (Button, Input, etc.)
│   │   ├── shared/       # Shared components across screens
│   │   ├── home-screen/  # Componentes específicos da Home
│   │   ├── onboarding/   # Componentes específicos do Onboarding
│   │   ├── filters/      # Filter components
│   │   └── illustrations/ # SVG illustrations
│   ├── contexts/         # React Context providers
│   │   ├── BookingContext.tsx
│   │   └── OnboardingContext.tsx
│   ├── hooks/            # Custom React hooks (generic)
│   │   └── queries/      # React Query hooks
│   ├── repositories/     # API gateway clients
│   ├── mappers/          # Transform DTOs to domain models
│   ├── mocks/            # MirageJS mock server
│   │   ├── routes/       # API route handlers
│   │   ├── models/       # MirageJS data models
│   │   ├── factories/    # Data factories
│   │   └── seeds/        # Seed data
│   ├── theme/            # Theme configuration
│   │   └── colors.ts     # Color palette
│   ├── types/            # TypeScript definitions
│   ├── lib/              # External libraries config
│   └── utils/            # Utility functions
├── assets/               # Images, fonts, Lottie animations
├── babel.config.js       # Babel configuration with path aliases
├── tailwind.config.js    # Tailwind/NativeWind configuration
├── metro.config.js       # Metro bundler configuration
├── tsconfig.json         # TypeScript configuration
├── app.json              # Expo configuration
└── package.json          # Dependencies
```

## Architecture

### Provider Hierarchy

The app's providers are nested in this specific order in `app/_layout.tsx`:

1. `GestureHandlerRootView` - Required for gesture handlers
2. `QueryClientProvider` - React Query caching and data fetching
3. `OnboardingProvider` - Onboarding state management
4. `BookingProvider` - Booking state management

This order matters—gesture detection must wrap everything, and React Query should be available to all contexts.

### State Management via BookingContext

The application uses a centralized `BookingContext` that provides global booking state throughout the app. This context manages:

- Selected hotel and room
- Check-in/check-out dates
- Number of guests
- Search location
- Payment method
- Helper methods: `calculateTotal()`, `getNights()`, `resetBooking()`

**Hourly Booking (Pensão)**: The context also supports hourly bookings ("Pensão" in Portuguese), a Brazilian hotel booking model. Key fields:
- `bookingType: 'nightly' | 'hourly'`
- `hourlyDuration: number | null` (2, 4, 6, 8, or 12 hours)
- `startTime: Date | null`
- Helper methods: `calculateHourlyTotal()`, `getEndTime()`, `isPensaoBooking()`

### Routing (Expo Router)

File-based routing with the following structure:

- `app/_layout.tsx` - Root layout with providers
- `app/(tabs)/` - Tab navigator (Home, Favorites, Bookings, Profile)
- `app/hotel/[id].tsx` - Dynamic hotel detail route
- `app/calendar.tsx` - Date selection
- `app/search.tsx` - Search results

Use `router.push('/path')` for navigation. The `router` object is available from `expo-router`.

### Data Management

The application uses a clean architecture with:

- **Gateways** (`src/repositories/`) - API clients (e.g., `HotelGateway`, `AuthGateway`)
- **React Query Hooks** (`src/hooks/queries/`) - Data fetching with caching (e.g., `useHotels`, `useAuth`)
- **Mappers** (`src/mappers/`) - Transform DTOs to domain models
- **MirageJS** (`src/mocks/`) - Mock API server for development

**MirageJS**: Automatically starts in development mode (`__DEV__`). Mock routes are registered in `src/mocks/server.ts` with 400ms latency to simulate real API calls. Routes are organized by feature (hotels, auth, bookings, etc.) in `src/mocks/routes/`.

### Toast Notifications

The app uses `react-native-toast-message` globally. Import and use:

```ts
import Toast from 'react-native-toast-message';

Toast.show({
  type: 'success' | 'error' | 'info',
  text1: 'Title',
  text2: 'Message',
});
```

## Styling Approach

- NativeWind (Tailwind CSS for React Native)
- Primary brand color: `#0E64D2` (blue)
- Custom colors defined in `tailwind.config.js` (primary, secondary, gray, success, warning, error)
- Common patterns:
  - Rounded corners: `rounded-2xl`, `rounded-xl`
  - Shadows via `shadow-sm`, `shadow-xl`
  - Spacing uses custom scale (xs=4px, sm=8px, md=12px, lg=16px, etc.)

## Key Conventions

- TypeScript interfaces defined inline or in `src/types/`
- Functional components with hooks
- Lucide icons used throughout
- Date handling via native Date objects
- All API calls go through Gateway classes
- All React Query hooks in `src/hooks/queries/`

### Organização de Componentes e Hooks

**Componentes específicos de uma tela:**
- Ficam em `src/components/` com nome da tela: `src/components/screen-name/`
- Exemplo: Componentes da Home → `src/components/home-screen/`
- Exemplo: Componentes do Onboarding → `src/components/onboarding/`

**Componentes genéricos/reutilizáveis:**
- `src/components/ui/` - Primitivos de UI (Button, Input, Card)
- `src/components/shared/` - Componentes compartilhados entre telas

**Hooks específicos de uma tela:**
- Ficam em `src/hooks/` com nome descritivo
- Exemplo: `src/hooks/useHomeFilters.ts`

**Hooks genéricos:**
- Ficam em `src/hooks/`
- Hooks de React Query em `src/hooks/queries/`
