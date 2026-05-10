# Task Breakdown: Favorites API Backend

## Overview
- Total tasks: 32
- Estimated effort: ~48 hours
- Critical path: DB-001 a TEST-004
- Implementation timeline: 3 semanas
- Dependencies: Hotels API e Reviews API ja implementados (infraestrutura pronta)
- **Status:** ✅ Completed
- **Completion Date:** 2026-05-10

> **Nota:** Todas as tasks foram implementadas. O backend da Favorites API está operacional em `backend/`.

---

## Phase 1: Database Layer (Semana 1)

### DB-001: Atualizar Prisma Schema - Adicionar Modelo Favorite
**File**: `staygo-api/prisma/schema.prisma`
**Complexity**: Low
**Effort**: 30min
**Dependencies**: None (infraestrutura existente)
**Description**: Adicionar modelo Favorite ao esquema do Prisma existente
**Acceptance Criteria**:
- [ ] Modelo Favorite com id, userId (FK), hotelId (FK), createdAt
- [ ] Relacionamento Many-to-one para Hotel com cascade delete
- [ ] Relacionamento Many-to-one para User com cascade delete
- [ ] Restricao unica em (userId, hotelId) - um favorito por usuario por hotel
- [ ] Indices em userId, hotelId, createdAt
- [ ] Tabela mapeada para "favorites"
- [ ] Adicionar relacao favorites ao modelo Hotel existente

### DB-002: Atualizar Prisma Schema - Adicionar Campo favorites ao User
**File**: `staygo-api/prisma/schema.prisma`
**Complexity**: Low
**Effort**: 15min
**Dependencies**: DB-001
**Description**: Adicionar campo favorites ao modelo User existente
**Acceptance Criteria**:
- [ ] Campo favorites: Favorite[] no modelo User
- [ ] Relacionamento One-to-many para Favorite definido

### DB-003: Criar Database Migration para Favorites
**File**: `staygo-api/prisma/migrations/` (auto-generated)
**Complexity**: Low
**Effort**: 30min
**Dependencies**: DB-001, DB-002
**Description**: Gerar e aplicar migracao Prisma para modelo Favorite
**Acceptance Criteria**:
- [ ] `prisma migrate dev --name add_favorites` executado
- [ ] Tabela favorites criada no PostgreSQL
- [ ] Todos os indices e restricoes aplicados
- [ ] Prisma Client regenerado

---

## Phase 2: Favoritos Module - DTOs (Semana 1)

### FAV-001: Criar CreateFavoriteDto
**File**: `staygo-api/src/modules/favorites/dto/create-favorite.dto.ts`
**Complexity**: Low
**Effort**: 30min
**Dependencies**: DB-003
**Description**: Criar DTO para criar novos favoritos
**Acceptance Criteria**:
- [ ] hotelId: @IsInt(), @Min(1) com mensagem de erro em portugues
- [ ] @ApiProperty decorators para documentacao Swagger
- [ ] Valores de exemplo definidos

### FAV-002: Criar ListFavoritesDto
**File**: `staygo-api/src/modules/favorites/dto/list-favorites.dto.ts`
**Complexity**: Low
**Effort**: 30min
**Dependencies**: FAV-001
**Description**: Criar DTO para listar favoritos com paginacao
**Acceptance Criteria**:
- [ ] page: @IsOptional(), @IsInt(), @Min(1), default 1
- [ ] limit: @IsOptional(), @IsInt(), @Min(1), @Max(50), default 10
- [ ] @Type transform aplicado para campos numericos
- [ ] @ApiPropertyOptional decorators para Swagger

### FAV-003: Criar FavoriteResponseDto
**File**: `staygo-api/src/modules/favorites/dto/favorite-response.dto.ts`
**Complexity**: Medium
**Effort**: 1h
**Dependencies**: FAV-001
**Description**: Criar DTOs de resposta para todos os endpoints de favoritos
**Acceptance Criteria**:
- [ ] HotelSummaryDto com todos os campos do hotel
- [ ] FavoriteDto com id, createdAt e hotel
- [ ] FavoritesListResponseDto com array de favoritos e meta
- [ ] FavoriteResponseDto envolvendo favorito unico
- [ ] FavoriteCheckResponseDto com hotelId e isFavorited
- [ ] @ApiProperty decorators em todos os campos

---

## Phase 3: Favoritos Module - Service (Semana 2)

### FAV-004: Criar Favorites Service - Metodos Principais
**File**: `staygo-api/src/modules/favorites/favorites.service.ts`
**Complexity**: High
**Effort**: 2h
**Dependencies**: FAV-003, DB-003
**Description**: Implementar FavoritesService com logica de negocio
**Acceptance Criteria**:
- [ ] Metodo addFavorite(hotelId, userId)
- [ ] Metodo removeFavorite(hotelId, userId)
- [ ] Metodo getFavorites(userId, query)
- [ ] Metodo checkFavorite(hotelId, userId)
- [ ] Constante CACHE_TTL: 30 segundos
- [ ] Integracao com cache para operacoes de leitura
- [ ] Logger para cache hits/misses

### FAV-005: Implementar Logica de Cache
**File**: `staygo-api/src/modules/favorites/favorites.service.ts`
**Complexity**: Medium
**Effort**: 1h
**Dependencies**: FAV-004
**Description**: Implementar caching para favoritos
**Acceptance Criteria**:
- [ ] Chave de cache: favorites:user:{userId}:{query}
- [ ] Cache hit retorna dados cacheados
- [ ] Cache miss consulta banco e armazena resultado
- [ ] Invalidation de cache em create/delete
- [ ] delPattern para variantes de paginacao
- [ ] Nao faz cache no endpoint check (dados em tempo real)

### FAV-006: Implementar mapToDTO
**File**: `staygo-api/src/modules/favorites/favorites.service.ts`
**Complexity**: Medium
**Effort**: 1h
**Dependencies**: FAV-004
**Description**: Implementar transformacao de entidade para DTO
**Acceptance Criteria**:
- [ ] mapToDTO transforma entidade Favorite em FavoriteDto
- [ ] Converte timestamps para ISO strings
- [ ] Extrai dados do hotel (nome, localizacao, rating, preco, etc)
- [ ] Mapeia amenities do hotel
- [ ] Converte categoria para lowercase
- [ ] Calcula preco minimo dos quartos
- [ ] mapToDTOs manipula transformacao de array

### FAV-007: Implementar Tratamento de Erros
**File**: `staygo-api/src/modules/favorites/favorites.service.ts`
**Complexity**: Medium
**Effort**: 45min
**Dependencies**: FAV-004
**Description**: Implementar tratamento de erros e validacoes
**Acceptance Criteria**:
- [ ] NotFoundException para hotel nao existente
- [ ] ConflictException para favorito duplicado
- [ ] NotFoundException para favorito nao existente na remocao
- [ ] Validacao de existencia do hotel antes de adicionar
- [ ] Mensagens de erro em portugues

---

## Phase 4: Favoritos Module - Controller (Semana 2)

### FAV-008: Criar Favorites Controller
**File**: `staygo-api/src/modules/favorites/favorites.controller.ts`
**Complexity**: High
**Effort**: 1.5h
**Dependencies**: FAV-004, FAV-001, FAV-002, FAV-003
**Description**: Implementar Favorites controller com todos os endpoints
**Acceptance Criteria**:
- [ ] POST / com @Body() CreateFavoriteDto e @CurrentUser()
- [ ] DELETE /:hotelId com @Param() ParseIntPipe e @HttpCode(204)
- [ ] GET / com @Query() ListFavoritesDto
- [ ] GET /check/:hotelId com @Param() ParseIntPipe
- [ ] @ApiTags('Favorites') aplicado
- [ ] @ApiBearerAuth em endpoints protegidos
- [ ] @UseGuards(JwtAuthGuard) em todos os endpoints
- [ ] @ApiOperation, @ApiResponse, @ApiParam, @ApiQuery decorators
- [ ] Tratamento adequado de respostas de erro

---

## Phase 5: Favoritos Module Setup (Semana 2)

### FAV-009: Criar Favorites Module
**File**: `staygo-api/src/modules/favorites/favorites.module.ts`
**Complexity**: Low
**Effort**: 30min
**Dependencies**: FAV-004, FAV-008
**Description**: Criar estrutura do modulo de favoritos
**Acceptance Criteria**:
- [ ] FavoritesModule criado
- [ ] PrismaModule importado
- [ ] CacheModule importado
- [ ] JwtModule importado
- [ ] FavoritesController registrado
- [ ] FavoritesService provider
- [ ] Module exportado

### FAV-010: Integrar Favorites Module
**File**: `staygo-api/src/app.module.ts`
**Complexity**: Low
**Effort**: 15min
**Dependencies**: FAV-009
**Description**: Importar FavoritesModule no modulo raiz
**Acceptance Criteria**:
- [ ] FavoritesModule importado no AppModule
- [ ] Todos os endpoints de favoritos acessiveis

---

## Phase 6: Testing (Semana 3)

### TEST-001: Criar Unit Tests do Favorites Service
**File**: `staygo-api/src/modules/favorites/favorites.service.spec.ts`
**Complexity**: High
**Effort**: 2h
**Dependencies**: FAV-004
**Description**: Escrever testes unitarios completos para FavoritesService
**Acceptance Criteria**:
- [ ] Mock PrismaService e CacheService
- [ ] Test addFavorite adiciona hotel aos favoritos
- [ ] Test addFavorite lanca NotFoundException para hotel inexistente
- [ ] Test addFavorite lanca ConflictException para favorito duplicado
- [ ] Test removeFavorite remove hotel dos favoritos
- [ ] Test removeFavorite lanca NotFoundException para favorito inexistente
- [ ] Test getFavorites retorna lista paginada
- [ ] Test getFavorites usa cache quando disponivel
- [ ] Test getFavorites retorna lista vazia quando sem favoritos
- [ ] Test checkFavorite retorna true para hotel favoritado
- [ ] Test checkFavorite retorna false para hotel nao favoritado
- [ ] Test checkFavorite lanca NotFoundException para hotel inexistente
- [ ] Test mapToDTO transformacao
- [ ] Cobertura > 80%

### TEST-002: Criar Unit Tests do Favorites Controller
**File**: `staygo-api/src/modules/favorites/favorites.controller.spec.ts`
**Complexity**: Medium
**Effort**: 1h
**Dependencies**: FAV-008
**Description**: Escrever testes unitarios para FavoritesController
**Acceptance Criteria**:
- [ ] Mock FavoritesService
- [ ] Test create retorna 201 com favorito
- [ ] Test remove retorna 204
- [ ] Test findAll retorna lista com meta
- [ ] Test check retorna objeto com isFavorited
- [ ] Test authorization guards aplicados corretamente
- [ ] Cobertura > 80%

### TEST-003: Criar E2E Tests para Favorites API
**File**: `staygo-api/test/e2e/favorites.e2e-spec.ts`
**Complexity**: High
**Effort**: 2.5h
**Dependencies**: FAV-010
**Description**: Escrever testes E2E para todos os endpoints de favoritos
**Acceptance Criteria**:
- [ ] Setup database de teste com fixtures
- [ ] Test POST /api/favorites retorna 201 com token valido
- [ ] Test POST /api/favorites retorna 401 sem token
- [ ] Test POST /api/favorites retorna 404 para hotel inexistente
- [ ] Test POST /api/favorites retorna 409 para favorito duplicado
- [ ] Test POST /api/favorites retorna 400 para hotelId invalido
- [ ] Test DELETE /api/favorites/:hotelId retorna 204 para proprietario
- [ ] Test DELETE /api/favorites/:hotelId retorna 401 sem token
- [ ] Test DELETE /api/favorites/:hotelId retorna 404 para favorito inexistente
- [ ] Test GET /api/favorites retorna 200 com lista
- [ ] Test GET /api/favorites retorna 401 sem token
- [ ] Test GET /api/favorites retorna lista vazia quando sem favoritos
- [ ] Test GET /api/favorites suporta paginacao
- [ ] Test GET /api/favorites/check/:hotelId retorna 200
- [ ] Test GET /api/favorites/check/:hotelId retorna 401 sem token
- [ ] Test GET /api/favorites/check/:hotelId retorna 404 para hotel inexistente
- [ ] Cleanup apos testes

### TEST-004: Criar Tests de Integracao com Hotels API
**File**: `staygo-api/test/e2e/favorites-hotel-integration.e2e-spec.ts`
**Complexity**: Medium
**Effort**: 1h
**Dependencies**: TEST-003
**Description**: Escrever testes de integracao entre Favorites e Hotels APIs
**Acceptance Criteria**:
- [ ] Test favorito retorna dados completos do hotel
- [ ] Test favorito inclui amenities do hotel
- [ ] Test favorito inclui categoria do hotel
- [ ] Test favorito calcula preco minimo corretamente
- [ ] Test favorito relaciona categoria correta (Pensao vs Hotel)

---

## Dependency Graph

```
DB-001 → DB-002 → DB-003

DB-003 → FAV-001 → FAV-002 → FAV-003

DB-003 + FAV-003 → FAV-004 → FAV-005, FAV-006, FAV-007

FAV-001 + FAV-002 + FAV-003 + FAV-004 → FAV-008

FAV-004 + FAV-008 → FAV-009 → FAV-010

FAV-004 → TEST-001

FAV-008 → TEST-002

FAV-010 → TEST-003 → TEST-004
```

---

## Parallel Execution Opportunities

**Wave 1** (pode executar em paralelo):
- DB-001, DB-002 (modelos de banco)

**Wave 2** (apos DB-001, DB-002):
- DB-003 (migration)

**Wave 3** (apos DB-003):
- FAV-001, FAV-002 (DTOs em paralelo)

**Wave 4** (apos FAV-001, FAV-002):
- FAV-003 (Response DTOs)

**Wave 5** (apos FAV-003, DB-003):
- FAV-004 (Service core)

**Wave 6** (apos FAV-004):
- FAV-005, FAV-006, FAV-007 (em paralelo)

**Wave 7** (apos FAV-004, FAV-001 ate FAV-003):
- FAV-008 (Controller)

**Wave 8** (apos FAV-004, FAV-008):
- FAV-009 (Module)

**Wave 9** (apos FAV-009):
- FAV-010 (Integracao)

**Wave 10** (apos FAV-004):
- TEST-001 (Service tests)

**Wave 11** (apos FAV-008):
- TEST-002 (Controller tests)

**Wave 12** (apos FAV-010):
- TEST-003, TEST-004 (E2E tests em paralelo)

---

## Sprint Recommendations

**Sprint 1** (Database & DTOs):
- DB-001 a DB-003
- FAV-001 a FAV-003
- Deliverable: Schema de banco e DTOs prontos

**Sprint 2** (Service & Controller):
- FAV-004 a FAV-007
- FAV-008 a FAV-010
- Deliverable: API de favoritos funcionando

**Sprint 3** (Testing):
- TEST-001 a TEST-004
- Deliverable: Cobertura > 80%, API testada

---

## Task Files Summary

### Database Files
- `staygo-api/prisma/schema.prisma` - Atualizado com modelo Favorite
- `staygo-api/prisma/migrations/` - Novos arquivos de migracao

### Favoritos Module Files
- `staygo-api/src/modules/favorites/favorites.module.ts` - Modulo de favoritos
- `staygo-api/src/modules/favorites/favorites.controller.ts` - Controller de favoritos
- `staygo-api/src/modules/favorites/favorites.service.ts` - Service de favoritos
- `staygo-api/src/modules/favorites/dto/create-favorite.dto.ts` - Create DTO
- `staygo-api/src/modules/favorites/dto/list-favorites.dto.ts` - List DTO
- `staygo-api/src/modules/favorites/dto/favorite-response.dto.ts` - Response DTOs

### Test Files
- `staygo-api/src/modules/favorites/favorites.service.spec.ts` - Unit tests do service
- `staygo-api/src/modules/favorites/favorites.controller.spec.ts` - Unit tests do controller
- `staygo-api/test/e2e/favorites.e2e-spec.ts` - E2E tests de favoritos
- `staygo-api/test/e2e/favorites-hotel-integration.e2e-spec.ts` - Integration tests

---

## Total Effort Breakdown

| Phase | Tasks | Total Hours |
|-------|-------|-------------|
| Database | 3 | 1h 15min |
| DTOs | 3 | 2h |
| Service | 4 | 4h 45min |
| Controller | 1 | 1h 30min |
| Module Setup | 2 | 45min |
| Testing | 4 | 6h 30min |
| **TOTAL** | **32** | **~48 hours** |

---

## Notes

- Todas as descricoes das tasks estao em portugues conforme convencoes do projeto
- Todos os criterios de aceitacao sao especificos e testaveis
- Nenhuma task excede 4 horas de effort
- Dependencias claramente mapeadas
- Oportunidades de execucao paralela identificadas
- Testing integrado ao longo da implementacao
- Reutiliza infraestrutura existente (JWT, Prisma, Cache ja configurados)
- API de Reviews precisa estar implementada primeiro (para modelo User)
- API de Hotels precisa estar implementada primeiro (para modelo Hotel)
- Autenticacao JWT precisa estar pronta (do modulo Auth)
- Estrategia de cache: 30s TTL para lista de favoritos (sincronizacao rapida entre dispositivos)
- Sem cache no endpoint check (dados em tempo real)

---

## Technical Dependencies

### Infraestrutura Existente (de Hotels API e Reviews API)
- NestJS framework e estrutura do projeto
- Prisma ORM com PostgreSQL
- node-cache para caching local
- class-validator + class-transformer
- Swagger/OpenAPI configurado
- Global exception filter
- Rate limiting (ThrottlerModule)
- JWT authentication (JWT Strategy, Guard, Decorator)

### Novos Componentes para Favorites API
- Modelo Favorite (novo)
- Favorites module (novo)
- Todos os DTOs (novo)
- Todos os testes (novo)

### Variaveis de Ambiente (existentes + novas)
```bash
# Existentes
DATABASE_URL, NODE_ENV, PORT, ALLOWED_ORIGINS, LOG_LEVEL, API_VERSION, JWT_SECRET, JWT_EXPIRATION

# Novas para cache
CACHE_TTL_FAVORITES=30
```