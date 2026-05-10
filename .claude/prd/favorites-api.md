# PRD: Sistema de Favoritos de Hotéis

## Visão Geral

### Descrição
Desenvolvimento do sistema de favoritos para o aplicativo StayGo, permitindo que usuários autenticados marquem hotéis como favoritos, visualizem sua lista de favoritos e removam hotéis da lista. O sistema persiste os favoritos no backend e exibe um ícone de coração nos cartões e detalhes dos hotéis.

### Justificativa do Negócio
- Usuários precisam de uma forma rápida de salvar hotéis de interesse para consulta posterior
- Favoritos aumentam o engajamento do usuário com o aplicativo
- A funcionalidade de favoritos é padrão em apps de reserva de hotéis
- Facilita a comparação entre hotéis salvos antes de tomar decisão de reserva

### Métricas de Sucesso
- Tempo de resposta médio < 150ms para operações de favoritos
- 99.9% de uptime (SLA)
- Sincronização instantânea entre dispositivos do usuário
- Suporte a 100+ requisições simultâneas

---

## User Stories

### US-001: Adicionar Hotel aos Favoritos
Como usuário autenticado do app, quero adicionar um hotel aos favoritos tocando no ícone de coração, para poder consultá-lo posteriormente.

**Critérios de Aceitação:**
- Dado que o usuário autenticado faz POST para `/api/favorites` com hotelId válido
- Então o sistema deve adicionar o hotel aos favoritos do usuário
- E deve retornar status 201 com os dados do favorito criado

- Dado que o usuário autenticado tenta adicionar um hotel que já está nos favoritos
- Então o sistema deve retornar status 409 (Conflito)
- E deve incluir mensagem de erro em português indicando duplicidade

- Dado que o usuário não autenticado faz POST para `/api/favorites`
- Então o sistema deve retornar status 401
- E deve incluir mensagem de erro em português

- Dado que o usuário tenta adicionar um hotel inexistente aos favoritos
- Então o sistema deve retornar status 404
- E deve incluir mensagem de erro em português

### US-002: Remover Hotel dos Favoritos
Como usuário autenticado, quero remover um hotel dos favoritos tocando novamente no ícone de coração, para manter minha lista atualizada.

**Critérios de Aceitação:**
- Dado que o usuário autenticado faz DELETE para `/api/favorites/:hotelId` onde o hotel está favoritado
- Então o sistema deve remover o hotel dos favoritos
- E deve retornar status 204 (No Content)

- Dado que o usuário autenticado tenta remover um hotel que não está nos favoritos
- Então o sistema deve retornar status 404
- E deve incluir mensagem de erro em português

- Dado que o usuário não autenticado faz DELETE para `/api/favorites/:hotelId`
- Então o sistema deve retornar status 401

### US-003: Visualizar Lista de Favoritos
Como usuário autenticado, quero visualizar minha lista de hotéis favoritos, para comparar opções e escolher onde ficar.

**Critérios de Aceitação:**
- Dado que o usuário autenticado faz GET para `/api/favorites`
- Então o sistema deve retornar lista de hotéis favoritos do usuário
- E deve incluir detalhes completos de cada hotel

- Dado que o usuário autenticado faz GET para `/api/favorites` com parâmetros de paginação
- Então o sistema deve retornar lista paginada de favoritos
- E deve incluir metadados de paginação

- Dado que o usuário não autenticado faz GET para `/api/favorites`
- Então o sistema deve retornar status 401

- Dado que o usuário não possui favoritos
- Então o sistema deve retornar array vazio com meta.total = 0

### US-004: Verificar Status de Favorito
Como usuário do app, quero verificar se um hotel específico está favoritado, para saber se preciso adicioná-lo ou removê-lo.

**Critérios de Aceitação:**
- Dado que o usuário autenticado faz GET para `/api/favorites/check/:hotelId` onde o hotel está favoritado
- Então o sistema deve retornar status 200
- E deve incluir `isFavorited: true` na resposta

- Dado que o usuário autenticado faz GET para `/api/favorites/check/:hotelId` onde o hotel não está favoritado
- Então o sistema deve retornar status 200
- E deve incluir `isFavorited: false` na resposta

- Dado que o usuário autenticado verifica um hotel inexistente
- Então o sistema deve retornar status 404

- Dado que o usuário não autenticado faz GET para `/api/favorites/check/:hotelId`
- Então o sistema deve retornar status 401

### US-005: Exibir Ícone de Favorito na Interface
Como usuário do app, quero ver um ícone de coração nos cartões de hotéis e na página de detalhes, para identificar rapidamente quais hotels são favoritos.

**Critérios de Aceitação:**
- Dado que o usuário visualiza a lista de hotéis na tela inicial
- Então o sistema deve exibir ícone de coração preenchido nos hotéis favoritados
- E deve exibir ícone de coração vazio nos hotéis não favoritados

- Dado que o usuário visualiza a página de detalhes de um hotel
- Então o sistema deve exibir o estado atual do favorito (preenchido ou vazio)
- E o ícone deve ser clicável para adicionar/remover favorito

- Dado que o usuário toca no ícone de favorito
- Então o sistema deve atualizar o estado imediatamente (otimistic update)
- E deve sincronizar com o backend em background

---

## Requisitos Funcionais

### FR-001: Adicionar Hotel aos Favoritos
**Endpoint:** `POST /api/favorites`
**Finalidade:** Adicionar um hotel à lista de favoritos do usuário autenticado

**Headers:**
| Header | Descrição | Obrigatório |
|--------|-----------|-------------|
| Authorization | Token JWT do usuário | Sim |

**Request Body:**
```json
{
  "hotelId": 1
}
```

**Validation Rules:**
- `hotelId`: integer, obrigatório, mínimo 1
- O hotel deve existir na base de dados

**Response (201 Created):**
```json
{
  "favorite": {
    "id": 1,
    "userId": 10,
    "hotelId": 1,
    "createdAt": "2026-05-09T10:30:00Z",
    "hotel": {
      "id": 1,
      "name": "Epic Sana Luanda Hotel",
      "location": "Marginal de Luanda",
      "rating": 4.8,
      "price": 180000,
      "image": "https://..."
    }
  }
}
```

**Response (400 Bad Request):**
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Parâmetros inválidos fornecidos",
    "details": {
      "hotelId": ["O ID do hotel é obrigatório"]
    }
  }
}
```

**Response (401 Unauthorized):**
```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Autenticação necessária para realizar esta operação"
  }
}
```

**Response (404 Not Found):**
```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Hotel não encontrado"
  }
}
```

**Response (409 Conflict):**
```json
{
  "error": {
    "code": "CONFLICT",
    "message": "Este hotel já está nos seus favoritos"
  }
}
```

### FR-002: Remover Hotel dos Favoritos
**Endpoint:** `DELETE /api/favorites/:hotelId`
**Finalidade:** Remover um hotel da lista de favoritos do usuário autenticado

**Path Parameters:**
| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| hotelId | number | ID único do hotel |

**Headers:**
| Header | Descrição | Obrigatório |
|--------|-----------|-------------|
| Authorization | Token JWT do usuário | Sim |

**Response (204 No Content):**
- Sem corpo de resposta

**Response (401 Unauthorized):**
```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Autenticação necessária para realizar esta operação"
  }
}
```

**Response (404 Not Found):**
```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Hotel não encontrado nos favoritos"
  }
}
```

### FR-003: Listar Favoritos do Usuário
**Endpoint:** `GET /api/favorites`
**Finalidade:** Obter lista de todos os hotéis favoritos do usuário autenticado

**Query Parameters:**
| Parâmetro | Tipo | Descrição | Obrigatório |
|-----------|------|-----------|-------------|
| page | number | Página atual (padrão: 1) | Não |
| limit | Itens por página (padrão: 10, máx: 50) | Não |

**Headers:**
| Header | Descrição | Obrigatório |
|--------|-----------|-------------|
| Authorization | Token JWT do usuário | Sim |

**Response (200 OK):**
```json
{
  "favorites": [
    {
      "id": 1,
      "createdAt": "2026-05-09T10:30:00Z",
      "hotel": {
        "id": 1,
        "name": "Epic Sana Luanda Hotel",
        "location": "Marginal de Luanda",
        "rating": 4.8,
        "reviews": 342,
        "price": 180000,
        "distance": "1.2 km",
        "image": "https://...",
        "description": "Hotel 5 estrelas...",
        "amenities": ["wifi", "pool", "gym"],
        "category": "luxury"
      }
    }
  ],
  "meta": {
    "total": 5,
    "page": 1,
    "perPage": 10,
    "totalPages": 1
  }
}
```

**Response (200 OK - Sem Favoritos):**
```json
{
  "favorites": [],
  "meta": {
    "total": 0,
    "page": 1,
    "perPage": 10,
    "totalPages": 0
  }
}
```

**Response (401 Unauthorized):**
```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Autenticação necessária para realizar esta operação"
  }
}
```

### FR-004: Verificar Status de Favorito
**Endpoint:** `GET /api/favorites/check/:hotelId`
**Finalidade:** Verificar se um hotel específico está favoritado pelo usuário

**Path Parameters:**
| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| hotelId | number | ID único do hotel |

**Headers:**
| Header | Descrição | Obrigatório |
|--------|-----------|-------------|
| Authorization | Token JWT do usuário | Sim |

**Response (200 OK - Favoritado):**
```json
{
  "hotelId": 1,
  "isFavorited": true
}
```

**Response (200 OK - Não Favoritado):**
```json
{
  "hotelId": 1,
  "isFavorited": false
}
```

**Response (404 Not Found):**
```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Hotel não encontrado"
  }
}
```

**Response (401 Unauthorized):**
```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Autenticação necessária para realizar esta operação"
  }
}
```

---

## Requisitos Não-Funcionais

### Performance
- Tempo de resposta < 150ms (percentil 95) para operações de favoritos
- Tempo de resposta < 200ms (percentil 95) para listagem de favoritos
- Suporte a 100 requisições/segundo

### Segurança
- Autenticação JWT obrigatória para todas as operações
- Autorização: usuário só pode gerenciar seus próprios favoritos
- Rate limiting: 50 requisições/minuto para criação de favoritos
- Validação de todos os parâmetros de entrada

### Disponibilidade
- SLA de 99.9% de uptime
- Cache para lista de favoritos do usuário (TTL: 30 segundos)
- Atualização instantânea do estado de favorito

### Consistência de Dados
- Índice único para evitar duplicidade de favoritos (um usuário = um favorito por hotel)
- Exclusão em cascata quando hotel é removido (opcional: remover favorito automaticamente)
- Sincronização em tempo real entre dispositivos do mesmo usuário

---

## Validações de Dados

### hotelId
- Tipo: Integer
- Obrigatório: Sim
- Mínimo: 1
- O hotel deve existir na tabela de hotéis

### userId
- Tipo: Integer
- Origem: Extraído do token JWT
- Obrigatório: Sim (para operações autenticadas)

### createdAt
- Tipo: DateTime
- Padrão: NOW() no momento da criação
- Formato: ISO 8601

---

## Tratamento de Erros

### Formato de Resposta de Erro
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Mensagem em português",
    "details": {} // Opcional - para erros de validação
  }
}
```

### Códigos de Erro

| Código | Status | Descrição |
|--------|--------|-----------|
| VALIDATION_ERROR | 400 | Parâmetros de entrada inválidos |
| UNAUTHORIZED | 401 | Usuário não autenticado |
| FORBIDDEN | 403 | Usuário não tem permissão |
| NOT_FOUND | 404 | Recurso não encontrado |
| CONFLICT | 409 | Conflito (ex: favorito já existe) |
| INTERNAL_ERROR | 500 | Erro interno do servidor |

### Mensagens de Erro (Português)
- `VALIDATION_ERROR`: "Parâmetros inválidos fornecidos"
- `UNAUTHORIZED`: "Autenticação necessária para realizar esta operação"
- `FORBIDDEN`: "Você não tem permissão para gerenciar este favorito"
- `NOT_FOUND`: "Hotel não encontrado" / "Hotel não encontrado nos favoritos"
- `CONFLICT`: "Este hotel já está nos seus favoritos"
- `INTERNAL_ERROR`: "Erro interno no servidor. Tente novamente mais tarde."

---

## Considerações Técnicas

### Stack Tecnológica
Seguir a mesma stack definida na hotels-api e reviews-api PRD:
- Runtime: Node.js 20 LTS
- Framework: NestJS
- ORM: Prisma
- Banco de Dados: PostgreSQL

### Estrutura de Banco de Dados

#### Tabela: favorites
```sql
CREATE TABLE favorites (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  hotel_id INTEGER REFERENCES hotels(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, hotel_id)
);
```

#### Índices Recomendados
- `idx_favorites_user_id`: busca por usuário
- `idx_favorites_hotel_id`: busca por hotel
- `idx_favorites_created_at`: ordenação por data
- `idx_favorites_user_created`: composto para listagem ordenada

### Integração com Hotels API
- O endpoint GET /api/favorites deve retornar detalhes completos do hotel
- Reutilizar a lógica de mapeamento de HotelDTO existente
- Incluir todas as informações relevantes para exibição na lista de favoritos

---

## Dependências

### Bloqueia este Feature
- AUTH-001: Sistema de Autenticação JWT (necessário para identificar usuário)
- HOTELS-001: API de Hotéis (necessário para obter detalhes dos hotéis favoritos)

### Bloqueado por este Feature
- FR-007: Comparação de Hotéis (pode usar favoritos para comparação)
- FR-008: Recomendação Personalizada (baseado em favoritos do usuário)

---

## Critérios de Aceitação do Projeto

### Funcional
- [x] POST /api/favorites cria favorito com autenticação
- [x] POST /api/favorites retorna 401 sem autenticação
- [x] POST /api/favorites retorna 409 para favorito duplicado
- [x] POST /api/favorites retorna 404 para hotel inexistente
- [x] DELETE /api/favorites/:hotelId remove favorito do usuário
- [x] DELETE /api/favorites/:hotelId retorna 404 para favorito inexistente
- [x] DELETE /api/favorites/:hotelId retorna 401 sem autenticação
- [x] GET /api/favorites retorna lista paginada de favoritos com detalhes do hotel
- [x] GET /api/favorites retorna 401 sem autenticação
- [x] GET /api/favorites/check/:hotelId retorna status correto
- [x] GET /api/favorites/check/:hotelId retorna 404 para hotel inexistente
- [x] Tratamento adequado de erros com mensagens em português

### Não-Funcional
- [x] Tempo de resposta < 150ms (p95) para operações de favoritos
- [x] Tempo de resposta < 200ms (p95) para listagem
- [x] Documentação OpenAPI/Swagger completa
- [x] Testes unitários com cobertura > 80%
- [x] Testes de integração para endpoints

### Qualidade
- [x] Código segue padrões do projeto
- [x] TypeScript types definidos
- [x] Logging estruturado implementado
- [x] Variáveis de ambiente configuradas

---

## Fluxos de Usuário

### Fluxo 1: Adicionar Hotel aos Favoritos
```
Usuário → Lista de Hotéis → Visualiza cartão de hotel
→ Toca no ícone de coração (vazio) → Ícone muda para preenchido
→ Fundo: POST /api/favorites → Confirmação de sucesso
```

### Fluxo 2: Remover Hotel dos Favoritos
```
Usuário → Lista de Favoritos ou Detalhes do Hotel
→ Toca no ícone de coração (preenchido) → Ícone muda para vazio
→ Fundo: DELETE /api/favorites/:hotelId → Confirmação de sucesso
```

### Fluxo 3: Visualizar Favoritos
```
Usuário → Aba "Favoritos" na barra de navegação
→ GET /api/favorites → Lista de hotéis favoritos carregada
→ Exibe cartões de hotels com informações completas
→ Paginação se necessário
```

### Fluxo 4: Verificar Status de Favorito
```
Usuário → Detalhes do Hotel ou Card de Hotel
→ Componente carrega → GET /api/favorites/check/:hotelId
→ Retorna isFavorited: true/false → Exibe ícone no estado correto
```

---

## Anexo: Estrutura de Dados do Hotel na Resposta

```json
{
  "hotel": {
    "id": 1,
    "name": "Epic Sana Luanda Hotel",
    "location": "Marginal de Luanda",
    "rating": 4.8,
    "reviews": 342,
    "price": 180000,
    "distance": "1.2 km",
    "image": "https://...",
    "description": "Hotel 5 estrelas com vista para o mar...",
    "amenities": ["wifi", "pool", "gym", "parking"],
    "category": "luxury"
  }
}
```

---

## Anexo: Estados do Ícone de Favorito

| Estado | Ícone | Descrição |
|--------|-------|-----------|
| Não favoritado | Coração vazio (outline) | Hotel não está nos favoritos do usuário |
| Favoritado | Coração preenchido (solid) | Hotel está nos favoritos do usuário |
| Carregando | Estado intermediário | Indicador visual durante a operação |

---

## Considerações de Interface (Mobile)

### Lista de Hotéis (Home)
- Ícone de coração no canto superior direito do cartão
- Tocar no coração adiciona aos favoritos
- Estado atual do favorito deve ser carregado junto com a lista

### Detalhes do Hotel
- Ícone de coração grande próximo ao nome do hotel
- Texto "Adicionar aos favoritos" ou "Remover dos favoritos"
- Feedback visual imediato (otimistic update)

### Aba Favoritos
- Lista dedicada de hotéis favoritados
- Empty state quando não há favoritos
- Swipe para remover (opcional)

---

**Versão:** 1.0
**Data de Criação:** 2026-05-09
**Data de Implementação:** 2026-05-10
**Prioridade:** Média
**Status:** ✅ Implementado