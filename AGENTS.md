# AGENTS.md

StayGo is a React Native Expo hotel booking application with a NestJS backend.

## Project Overview

- **Frontend**: React Native with Expo SDK 54, Expo Router, NativeWind, React Query, MirageJS (mock)
- **Backend**: NestJS, Prisma ORM, PostgreSQL (in `backend/` directory)
- **Design**: Figma at https://www.figma.com/design/HhhgjHUfiMTXW1zE8e7KDH/StayGo-Hotel-Booking-App-UI

## Development Commands

### Frontend
- **Install dependencies**: `npm install` or `pnpm install`
- **Start Expo dev server**: `npm start` or `pnpm start`
- **Run on iOS**: `npm run ios` or `pnpm ios`
- **Run on Android**: `npm run android` or `pnpm android`
- **Run on Web**: `npm run web` or `pnpm web`

### Backend
- **Install dependencies**: `cd backend && npm install`
- **Start dev server**: `cd backend && npm run start:dev`
- **Run migrations**: `cd backend && npx prisma migrate dev`
- **Run tests**: `cd backend && npm run test`
- **Run e2e tests**: `cd backend && npm run test:e2e`

## Path Aliases (Frontend)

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
│   ├── hooks/            # Custom React hooks
│   │   └── queries/      # React Query hooks
│   ├── repositories/     # API gateway clients
│   ├── mappers/          # Transform DTOs to domain models
│   ├── mocks/            # MirageJS mock server
│   ├── theme/            # Theme configuration
│   ├── types/            # TypeScript definitions
│   ├── lib/              # External libraries config
│   └── utils/            # Utility functions
├── backend/               # NestJS backend
│   ├── src/
│   │   ├── modules/      # Feature modules (hotels, auth, etc.)
│   │   ├── common/       # Shared code (filters, guards, interceptors)
│   │   ├── config/       # Configuration
│   │   └── database/     # PrismaService
│   ├── prisma/           # Prisma schema and migrations
│   └── test/             # E2E tests
└── assets/               # Images, fonts, Lottie animations
```

## Architecture

### Provider Hierarchy (Frontend)

Nested in this specific order in `app/_layout.tsx`:
1. `GestureHandlerRootView`
2. `QueryClientProvider`
3. `OnboardingProvider`
4. `BookingProvider`

### State Management

- **BookingContext**: Hotel/room selection, dates, guests, payment, hourly booking (Pensão)
- **OnboardingContext**: Onboarding flow state
- **React Query**: Data fetching with caching via hooks in `src/hooks/queries/`

### Backend Architecture (Clean Architecture)

- **Controllers** → **Services** → **Repositories** → **Prisma ORM**
- Validation with `class-validator` + `class-transformer`
- Global `ValidationPipe` with `whitelist`, `forbidNonWhitelisted`, `transform`, `enableImplicitConversion`
- JWT authentication with guards
- Error handling with exception filters

### Data Flow

- **Frontend**: Gateway → React Query Hook → Component
- **Backend**: Controller → Service → Repository → Prisma

## Styling

- NativeWind (Tailwind CSS for React Native)
- Primary brand color: `#0E64D2` (blue)
- Custom colors in `tailwind.config.js`
- Rounded corners: `rounded-2xl`, `rounded-xl`
- Shadows: `shadow-sm`, `shadow-xl`

## Key Conventions

- TypeScript interfaces defined inline or in `src/types/`
- Functional components with hooks
- Lucide icons used throughout
- Date handling via native Date objects
- All API calls go through Gateway classes
- All React Query hooks in `src/hooks/queries/`

### Component Organization

- Screen-specific components: `src/components/<screen-name>/`
- Generic UI primitives: `src/components/ui/`
- Shared components: `src/components/shared/`
- Screen-specific hooks: `src/hooks/use<Screen>Filters.ts`
- React Query hooks: `src/hooks/queries/`

## Toast Notifications

```ts
import Toast from 'react-native-toast-message';

Toast.show({
  type: 'success' | 'error' | 'info',
  text1: 'Title',
  text2: 'Message',
});
```

## External References

For detailed pipeline workflows, PRDs, technical designs, and task breakdowns, refer to:
- `.claude/prd/` - Product requirement documents
- `.claude/design/` - Technical design documents
- `.claude/tasks/` - Task breakdowns
- `.claude/pipelines.md` - Pipeline configuration guide