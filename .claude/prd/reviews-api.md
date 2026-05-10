# PRD: Sistema de Reviews para Hotéis

## Visão Geral

### Descrição
Desenvolvimento da API de reviews para o aplicativo StayGo, permitindo que usuários visualizem, criem, atualizem e excluam avaliações de hotéis. O sistema calcula automaticamente a média de avaliações por hotel e exibe informações detalhadas de cada review.

### Justificativa do Negócio
- Usuários precisam de social proof para tomar decisões de reserva
- Avaliações genuínas aumentam a confiança no produto
- Sistema de reviews é essencial para competição no mercado hoteleiro
- Feedback dos usuários contribui para melhoria contínua dos serviços

### Métricas de Sucesso
- Tempo de resposta médio < 200ms para listagem de reviews
- 99.9% de uptime (SLA)
- Média de avaliações atualizada em tempo real após nova review
- Suporte a 100+ requisições simultâneas

---

## User Stories

### US-001: Visualizar Reviews de um Hotel
Como usuário do app, quero ver as avaliações de um hotel específico, para verificar a qualidade do serviço antes de fazer minha reserva.

**Critérios de Aceitação:**
- Dado que o usuário faz uma requisição GET para `/api/hotels/:id/reviews` com ID válido
- Então o sistema deve retornar lista de reviews do hotel
- E deve incluir metadados de paginação

- Dado que o usuário faz uma requisição GET para `/api/hotels/:id/reviews` com ID de hotel inexistente
- Então o sistema deve retornar status 404
- E deve incluir mensagem de erro em português

- Dado que o usuário faz uma requisição GET para `/api/hotels/:id/reviews` com parâmetro `page=2`
- Então o sistema deve retornar a segunda página de reviews

### US-002: Criar Review Após Estadia
Como usuário autenticado do app, quero criar uma avaliação após me hospedar em um hotel, para compartilhar minha experiência com outros usuários.

**Critérios de Aceitação:**
- Dado que o usuário autenticado faz POST para `/api/hotels/:id/reviews` com dados válidos
- Então o sistema deve criar a nova review
- E deve retornar os dados da review criada com status 201

- Dado que o usuário faz POST para `/api/hotels/:id/reviews` com rating fora do intervalo 1-5
- Então o sistema deve retornar status 400
- E deve incluir mensagem de validação em português

- Dado que o usuário não autenticado faz POST para `/api/hotels/:id/reviews`
- Então o sistema deve retornar status 401
- E deve incluir mensagem de erro em português

### US-003: Atualizar Própria Review
Como usuário autenticado, quero poder atualizar minha avaliação, para corrigir informações ou adicionar mais detalhes sobre minha experiência.

**Critérios de Aceitação:**
- Dado que o usuário autenticado faz PUT para `/api/reviews/:id` com dados válidos
- Então o sistema deve atualizar a review
- E deve retornar os dados atualizados

- Dado que o usuário autenticado tenta atualizar uma review de outro usuário
- Então o sistema deve retornar status 403
- E deve incluir mensagem de erro em português

- Dado que o usuário autenticado faz PUT para `/api/reviews/:id` com rating inválido
- Então o sistema deve retornar status 400
- E deve incluir mensagem de validação

### US-004: Excluir Própria Review
Como usuário autenticado, quero poder excluir minha avaliação, caso eu mude de opinião ou cometa um erro.

**Critérios de Aceitação:**
- Dado que o usuário autenticado faz DELETE para `/api/reviews/:id` onde a review pertence a ele
- Então o sistema deve excluir a review
- E deve retornar status 204 (No Content)

- Dado que o usuário autenticado tenta excluir uma review de outro usuário
- Então o sistema deve retornar status 403
- E deve incluir mensagem de erro em português

- Dado que o usuário autenticado tenta excluir uma review inexistente
- Então o sistema deve retornar status 404

### US-005: Visualizar Média de Avaliações
Como usuário do app, quero ver a nota média de um hotel rapidamente, para tomar decisão rápida sobre reservas.

**Critérios de Aceitação:**
- Dado que o usuário faz uma requisição GET para `/api/hotels/:id/reviews/average`
- Então o sistema deve retornar a nota média calculada
- E deve incluir o número total de reviews

- Dado que o hotel não possui nenhuma review
- Então o sistema deve retornar média como null ou 0
- E deve retornar totalReviews como 0

### US-006: Detalhes de uma Review Específica
Como usuário do app, quero ver os detalhes de uma avaliação específica, para ler a avaliação completa de um usuário.

**Critérios de Aceitação:**
- Dado que o usuário faz GET para `/api/reviews/:id` com ID válido
- Então o sistema deve retornar os dados completos da review
- E deve incluir informações do usuário que criou

- Dado que o usuário faz GET para `/api/reviews/:id` com ID inexistente
- Então o sistema deve retornar status 404

---

## Requisitos Funcionais

### FR-001: Listar Reviews de um Hotel
**Endpoint:** `GET /api/hotels/:id/reviews`
**Finalidade:** Listar todas as reviews de um hotel específico com paginação

**Path Parameters:**
| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| id | number | ID único do hotel |

**Query Parameters:**
| Parâmetro | Tipo | Descrição | Obrigatório |
|-----------|------|-----------|-------------|
| page | number | Página atual (padrão: 1) | Não |
| limit | number | Itens por página (padrão: 10, máx: 50) | Não |
| sortBy | string | Ordenação (date-asc, date-desc, rating-asc, rating-desc) | Não |

**Response (200 OK):**
```json
{
  "reviews": [
    {
      "id": 1,
      "rating": 5,
      "comment": "Excelente hotel! Atendimento impecável.",
      "createdAt": "2026-05-01T10:30:00Z",
      "updatedAt": "2026-05-01T10:30:00Z",
      "user": {
        "id": 10,
        "name": "João Silva",
        "avatar": "https://..."
      }
    }
  ],
  "meta": {
    "total": 25,
    "page": 1,
    "perPage": 10,
    "totalPages": 3
  }
}
```

### FR-002: Criar Nova Review
**Endpoint:** `POST /api/hotels/:id/reviews`
**Finalidade:** Criar uma nova avaliação para um hotel

**Path Parameters:**
| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| id | number | ID único do hotel |

**Request Body:**
```json
{
  "rating": 5,
  "comment": "Excelente experiência! Recomendo."
}
```

**Headers:**
| Header | Descrição | Obrigatório |
|--------|-----------|-------------|
| Authorization | Token JWT do usuário | Sim |

**Validation Rules:**
- `rating`: integer, obrigatório, mínimo 1, máximo 5
- `comment`: string, obrigatório, mínimo 10 caracteres, máximo 1000 caracteres

**Response (201 Created):**
```json
{
  "id": 26,
  "rating": 5,
  "comment": "Excelente experiência! Recomendo.",
  "createdAt": "2026-05-09T14:30:00Z",
  "updatedAt": "2026-05-09T14:30:00Z",
  "hotelId": 1,
  "user": {
    "id": 10,
    "name": "João Silva",
    "avatar": "https://..."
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
      "rating": ["A avaliação deve ser entre 1 e 5"],
      "comment": ["O comentário deve ter no mínimo 10 caracteres"]
    }
  }
}
```

### FR-003: Atualizar Review
**Endpoint:** `PUT /api/reviews/:id`
**Finalidade:** Atualizar uma review existente

**Path Parameters:**
| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| id | number | ID único da review |

**Headers:**
| Header | Descrição | Obrigatório |
|--------|-----------|-------------|
| Authorization | Token JWT do usuário | Sim |

**Request Body:**
```json
{
  "rating": 4,
  "comment": "Boa experiência, mas o café da manhã poderia ser melhor."
}
```

**Response (200 OK):**
```json
{
  "id": 26,
  "rating": 4,
  "comment": "Boa experiência, mas o café da manhã poderia ser melhor.",
  "createdAt": "2026-05-09T14:30:00Z",
  "updatedAt": "2026-05-09T16:00:00Z",
  "hotelId": 1,
  "user": {
    "id": 10,
    "name": "João Silva"
  }
}
```

**Response (403 Forbidden):**
```json
{
  "error": {
    "code": "FORBIDDEN",
    "message": "Você não tem permissão para editar esta avaliação"
  }
}
```

### FR-004: Excluir Review
**Endpoint:** `DELETE /api/reviews/:id`
**Finalidade:** Excluir uma review existente

**Path Parameters:**
| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| id | number | ID único da review |

**Headers:**
| Header | Descrição | Obrigatório |
|--------|-----------|-------------|
| Authorization | Token JWT do usuário | Sim |

**Response (204 No Content):**
- Sem corpo de resposta

**Response (403 Forbidden):**
```json
{
  "error": {
    "code": "FORBIDDEN",
    "message": "Você não tem permissão para excluir esta avaliação"
  }
}
```

### FR-005: Obter Média de Avaliações
**Endpoint:** `GET /api/hotels/:id/reviews/average`
**Finalidade:** Obter a nota média de um hotel

**Path Parameters:**
| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| id | number | ID único do hotel |

**Response (200 OK):**
```json
{
  "averageRating": 4.5,
  "totalReviews": 25,
  "ratingDistribution": {
    "5": 15,
    "4": 5,
    "3": 3,
    "2": 1,
    "1": 1
  }
}
```

**Response (200 OK - Sem Reviews):**
```json
{
  "averageRating": null,
  "totalReviews": 0,
  "ratingDistribution": {
    "5": 0,
    "4": 0,
    "3": 0,
    "2": 0,
    "1": 0
  }
}
```

### FR-006: Obter Detalhes de uma Review
**Endpoint:** `GET /api/reviews/:id`
**Finalidade:** Obter detalhes completos de uma review específica

**Path Parameters:**
| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| id | number | ID único da review |

**Response (200 OK):**
```json
{
  "review": {
    "id": 26,
    "rating": 5,
    "comment": "Excelente experiência! Recomendo.",
    "createdAt": "2026-05-09T14:30:00Z",
    "updatedAt": "2026-05-09T14:30:00Z",
    "hotelId": 1,
    "hotelName": "Epic Sana Luanda Hotel",
    "user": {
      "id": 10,
      "name": "João Silva",
      "avatar": "https://..."
    }
  }
}
```

---

## Requisitos Não-Funcionais

### Performance
- Tempo de resposta < 200ms (percentil 95) para listagem de reviews
- Tempo de resposta < 300ms para criação de review
- Suporte a 100 requisições/segundo

### Segurança
- Autenticação JWT obrigatória para criação, atualização e exclusão de reviews
- Autorização: usuário só pode editar/excluir próprias reviews
- Rate limiting: 50 requisições/minuto para criação de reviews
- Validação de todos os parâmetros de entrada

### Disponibilidade
- SLA de 99.9% de uptime
- Cache para cálculo de média (TTL: 1 minuto)
- Atualização de média em background após nova review

### Consistência de Dados
- Atualização atômica da média do hotel ao criar/atualizar/excluir review
- Índice único para evitar duplicidade de reviews (um usuário = uma review por hotel)

---

## Validações de Dados

### Rating
- Tipo: Integer
- Intervalo: 1 a 5
- Obrigatório: Sim

### Comment
- Tipo: String
- Mínimo: 10 caracteres
- Máximo: 1000 caracteres
- Obrigatório: Sim

### User
- ID extraído do token JWT
- Usuário deve estar autenticado para operações de escrita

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
| CONFLICT | 409 | Conflito (ex: já existe review) |
| INTERNAL_ERROR | 500 | Erro interno do servidor |

### Mensagens de Erro (Português)
- `VALIDATION_ERROR`: "Parâmetros inválidos fornecidos"
- `UNAUTHORIZED`: "Autenticação necessária para realizar esta operação"
- `FORBIDDEN`: "Você não tem permissão para editar esta avaliação"
- `NOT_FOUND`: "Avaliação não encontrada"
- `NOT_FOUND_HOTEL`: "Hotel não encontrado"
- `CONFLICT`: "Você já criou uma avaliação para este hotel"
- `INTERNAL_ERROR`: "Erro interno no servidor. Tente novamente mais tarde."

---

## Considerações Técnicas

### Stack Tecnológica
Seguir a mesma stack definida na hotels-api PRD:
- Runtime: Node.js 20 LTS
- Framework: NestJS
- ORM: Prisma
- Banco de Dados: PostgreSQL

### Estrutura de Banco de Dados

#### Tabela: reviews
```sql
CREATE TABLE reviews (
  id SERIAL PRIMARY KEY,
  hotel_id INTEGER REFERENCES hotels(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(hotel_id, user_id)
);
```

#### Índices Recomendados
- `idx_reviews_hotel_id`: busca por hotel
- `idx_reviews_user_id`: busca por usuário
- `idx_reviews_created_at`: ordenação por data
- `idx_reviews_rating`: filtros de avaliação

### Integração com Hotels API
- O endpoint GET /api/hotels/:id deve retornar a média de avaliações (campo `rating`)
- Contagem de reviews disponível no campo `reviews`
- Dados atualizados em tempo real

---

## Dependências

### Bloqueia este Feature
- AUTH-001: Sistema de Autenticação JWT (necessário para identificar usuário)

### Bloqueado por este Feature
- FR-006: Sistema de Favoritos (pode usar reviews para排序)
- FR-007: Sistema de Recomendações (baseado em avaliações)

---

## Critérios de Aceitação do Projeto

### Funcional
- [x] GET /api/hotels/:id/reviews retorna lista paginada de reviews
- [x] GET /api/hotels/:id/reviews/:id retorna 404 para hotel inexistente
- [x] POST /api/hotels/:id/reviews cria nova review com autenticação
- [x] POST /api/hotels/:id/reviews retorna 401 sem autenticação
- [x] POST /api/hotels/:id/reviews retorna 400 para dados inválidos
- [x] PUT /api/reviews/:id atualiza review do próprio usuário
- [x] PUT /api/reviews/:id retorna 403 para review de outro usuário
- [x] DELETE /api/reviews/:id exclui review do próprio usuário
- [x] DELETE /api/reviews/:id retorna 403 para review de outro usuário
- [x] GET /api/hotels/:id/reviews/average retorna média calculada
- [x] GET /api/hotels/:id/reviews/average retorna distribuição de notas
- [x] GET /api/reviews/:id retorna detalhes da review
- [x] Tratamento adequado de erros com mensagens em português

### Não-Funcional
- [x] Tempo de resposta < 200ms (p95) para listagem
- [x] Tempo de resposta < 300ms (p95) para criação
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

### Fluxo 1: Visualizar Reviews
```
Usuário → Hotel Details → Scroll Reviews → Ver lista paginada
```

### Fluxo 2: Criar Review
```
Usuário (autenticado) → Hotel Details → Ver "Escrever Avaliação"
→ Formulário (rating + comentário) → Submit → Confirmação
→ Média atualizada
```

### Fluxo 3: Editar Review
```
Usuário (autenticado) → Minhas Avaliações → Selecionar review
→ Editar → Formulário preenchido → Modificar → Submit
→ Confirmação → Média atualizada
```

### Fluxo 4: Excluir Review
```
Usuário (autenticado) → Minhas Avaliações → Selecionar review
→ Excluir → Confirmação → Review removida → Média atualizada
```

---

## Anexo: Códigos de Rating

| Rating | Descrição | Representação |
|--------|-----------|---------------|
| 1 | Péssimo | "Péssimo - não recomendado" |
| 2 | Ruim | "Ruim - experiência abaixo do esperado" |
| 3 | Regular | "Regular - experiência dentro do esperado" |
| 4 | Bom | "Bom - experiência positiva" |
| 5 | Excelente | "Excelente - superou expectativas" |

---

**Versão:** 1.0
**Data de Criação:** 2026-05-09
**Data de Implementação:** 2026-05-10
**Prioridade:** Média
**Status:** ✅ Implementado