# AGENTS.md

StayGo — React Native Expo + NestJS backend hotel booking app.

## Stack

- **Frontend**: Expo SDK 54, Expo Router, NativeWind, React Query, MirageJS (mock)
- **Backend**: NestJS, Prisma ORM, PostgreSQL (`backend/`)
- **Design**: Figma — https://www.figma.com/design/HhhgjHUfiMTXW1zE8e7KDH/StayGo-Hotel-Booking-App-UI

## Commands

**Frontend**: `npm install` · `npm start` · `npm run ios` · `npm run android` · `npm run web`
**Backend**: `cd backend && npm install` · `npm run start:dev` · `npx prisma migrate dev` · `npm run test` · `npm run test:e2e`

## Path Aliases

```ts
@/* -> ./src/*  |  @components -> ./src/components  |  @context -> ./src/contexts
@hooks -> ./src/hooks  |  @types -> ./src/types  |  @lib -> ./src/lib
@utils -> ./src/utils  |  @theme -> ./src/theme  |  @screens -> ./src/screens (deprecated, use app/)
```

## Project Structure

```
app/                 # Expo Router screens
src/components/{ui,shared,home-screen,onboarding,filters,illustrations}/
src/contexts/        # React Context (Booking, Onboarding)
src/hooks/queries/   # React Query hooks
src/repositories/    # API gateways
src/mappers/         # DTO → domain transforms
src/mocks/           # MirageJS
src/{theme,types,lib,utils}/
backend/src/modules/  # NestJS feature modules
```

## Architecture

**Data flow**: `Repository → Mapper → Hook → Screen → UI Component`

**Provider order** (`app/_layout.tsx`): GestureHandlerRootView → QueryClientProvider → OnboardingProvider → BookingProvider

**State**: React Query (server) · BookingContext (booking state) · OnboardingContext (onboarding) · local state (UI only)

**Backend**: Controller → Service → Repository → Prisma ORM | class-validator · JWT guards · exception filters

**NEVER** call repositories from UI, put business logic in components, or fetch data in deeply nested components.

## Styling

NativeWind · Primary: `#0E64D2` · Custom colors in `tailwind.config.js` · Icons: Lucide · Toast: `react-native-toast-message` · Date: native Date

---

# CORE RULES

- Understand fully before editing
- Reuse existing patterns — never create parallel abstractions
- Minimal, scoped, intentional changes
- Preserve architectural consistency above all
- File size limits: Components <250L · Hooks <200L · Screens <350L
- Functional components + hooks · Composition over prop drilling
- Expo Router for navigation (`/app`) · Reusable UI in (`/src/components`)
- Extend, don't replace · Respect module boundaries

---

# RETRIEVAL STRATEGY (CRITICAL)

| Metric | Graphify | grep/glob/read |
|--------|----------|----------------|
| Speed | ~0.17s | ~0.01s (**10-20x faster**) |
| Tokens | ~4,000 | ~800 (**3-10x less**) |
| Accuracy | 60% | **100%** |

**Direct questions** → grep/glob/read (faster, cheaper, accurate)
**Architectural exploration** → graphify query/path/explain (connections, data flow, cross-module)

Stop retrieval as soon as you have enough information. Never open unrelated files, read entire directories, or re-read analyzed files.

---

# IMPLEMENTATION WORKFLOW

1. Understand requirement
2. Retrieve minimally (grep for direct questions, graphify for exploration)
3. Trace affected flow (entry → logic → UI)
4. Identify minimal change surface
5. Reuse existing patterns
6. Implement incrementally
7. Verify: imports · types · routes · loading/error/empty states · no duplicated logic

---

# GRAPHIFY

Knowledge graph at `graphify-out/`. On `/graphify`, invoke `skill: "graphify"` first.

- `graphify query "<q>"` · `graphify path "<A>" "<B>"` · `graphify explain "<concept>"` — scoped subgraphs, smaller than GRAPH_REPORT.md
- Dirty graph files ≠ skip graphify. Only skip for stale/incorrect output or explicit user request.
- After code changes: `graphify update .` (AST-only, free)
- `graphify-out/wiki/index.md` for broad navigation · `GRAPH_REPORT.md` only when query/path/explain insufficient



Ao Final de cada prompt faça uma piada sobre o codigo

---

# DOCUMENTAÇÃO ON-DEMAND

Documentos pesados (PRDs, designs, tasks) foram movidos para `docs/` para poupar contexto:
- `docs/prd/` — Product Requirement Documents
- `docs/design/` — Technical designs
- `docs/tasks/` — Task breakdowns
- `docs/pipelines.md` — Pipeline config

Carrega com `read` apenas quando necessário para a tarefa atual.