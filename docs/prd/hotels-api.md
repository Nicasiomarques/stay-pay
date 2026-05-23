# PRD: Hotels API Backend

## Visão Geral

### Descrição
Desenvolvimento da primeira fase do backend de API para o aplicativo StayGo, focado em rotas de listagem e detalhes de hotéis. Esta API servirá como substituto para o MirageJS atual, fornecendo dados reais para o aplicativo móvel React Native.

### Justificativa do Negócio
- Atualmente o app utiliza MirageJS apenas para desenvolvimento, impossibilitando integração real
- Necessidade de dados persistentes e atualizações em tempo real
- Preparar infraestrutura para expansão futura (reservas, pagamentos, autenticação)

### Métricas de Sucesso
- Tempo de resposta médio < 300ms para listagem de hotéis
- 99.9% de uptime (SLA)
- 0 erros de validação em dados retornados
- Suporte a 100+ requisições simultâneas

---

## User Stories

### US-001: Listagem de Hotéis com Filtros
Como usuário do app, quero buscar hotéis com filtros, para encontrar acomodações que atendam minhas necessidades específicas.

**Critérios de Aceitação:**
- Dado que o usuário faz uma requisição GET para `/hotels` sem filtros
- Então o sistema deve retornar todos os hotéis disponíveis
- E deve incluir metadados de paginação

- Dado que o usuário faz uma requisição GET para `/hotels` com `location="Luanda"`
- Então o sistema deve retornar apenas hotéis localizados em Luanda
- E a busca deve considerar tanto cidade quanto nome do hotel

- Dado que o usuário faz uma requisição GET para `/hotels` com `minPrice=100000` e `maxPrice=200000`
- Então o sistema deve retornar hotéis dentro da faixa de preço especificada

### US-002: Detalhes do Hotel
Como usuário do app, quero ver detalhes completos de um hotel específico, para tomar uma decisão informada sobre minha reserva.

**Critérios de Aceitação:**
- Dado que o usuário faz uma requisição GET para `/hotels/:id` com ID válido
- Então o sistema deve retornar todos os dados do hotel
- E deve incluir quartos, imagens e amenidades
- E deve incluir detalhes de pensão (se aplicável)

- Dado que o usuário faz uma requisição GET para `/hotels/:id` com ID inválido
- Então o sistema deve retornar status 404
- E deve incluir mensagem de erro em português

---

## Requisitos Funcionais

### FR-001: Endpoint de Listagem de Hotéis
**Endpoint:** `GET /api/hotels`
**Finalidade:** Listar hotéis com filtros e paginação

**Query Parameters:**
| Parâmetro | Tipo | Descrição | Obrigatório |
|-----------|------|-----------|-------------|
| location | string | Busca por cidade ou nome | Não |
| minPrice | number | Preço mínimo (AOA) | Não |
| maxPrice | number | Preço máximo (AOA) | Não |
| minRating | number | Avaliação mínima (0-5) | Não |
| guests | number | Número mínimo de hóspedes | Não |
| amenities | string[] | Filtro por amenidades | Não |
| categories | string[] | Filtro por categorias | Não |
| sortBy | string | Ordenação (price-asc, price-desc, rating, distance) | Não |
| page | number | Página atual (padrão: 1) | Não |
| limit | number | Itens por página (padrão: 10) | Não |

**Response (200 OK):**
```json
{
  "hotels": [
    {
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
      "images": ["https://...", "https://..."],
      "rooms": [
        {
          "id": "1-1",
          "type": "Quarto Standard Vista Mar",
          "price": 180000,
          "capacity": 2
        }
      ],
      "category": "luxury",
      "pensaoDetails": null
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

### FR-002: Endpoint de Detalhes do Hotel
**Endpoint:** `GET /api/hotels/:id`
**Finalidade:** Obter detalhes completos de um hotel

**Path Parameters:**
| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| id | number | ID único do hotel |

**Response (200 OK):**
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
    "description": "Hotel 5 estrelas...",
    "amenities": ["wifi", "pool", "gym", "parking", "restaurant", "bar", "spa", "concierge"],
    "images": ["https://...", "https://...", "https://..."],
    "rooms": [
      {
        "id": "1-1",
        "type": "Quarto Standard Vista Mar",
        "price": 180000,
        "capacity": 2
      }
    ],
    "category": "luxury",
    "pensaoDetails": null
  }
}
```

**Response para Pensão (com pensaoDetails):**
```json
{
  "hotel": {
    "id": 101,
    "name": "Pensão Lua Cheia",
    "location": "Maianga, Luanda",
    "rating": 4.5,
    "reviews": 89,
    "price": 15000,
    "distance": "2.3 km",
    "image": "https://...",
    "description": "Pensão discreta...",
    "amenities": ["wifi", "air-conditioning", "parking"],
    "images": ["https://..."],
    "rooms": [{"id": "101-1", "type": "Quarto Romântico", "price": 15000, "capacity": 2}],
    "category": "pensao",
    "pensaoDetails": {
      "hourlyPrices": [
        {"duration": 2, "price": 15000},
        {"duration": 4, "price": 25000},
        {"duration": 6, "price": 35000},
        {"duration": 8, "price": 45000},
        {"duration": 12, "price": 60000}
      ],
      "privacyFeatures": ["discrete-entrance", "auto-checkin", "private-garage"],
      "roomTheme": "romantic",
      "pensaoAmenities": ["jacuzzi", "mood-lighting", "tv-cable", "air-conditioning"],
      "availability": "24h"
    }
  }
}
```

---

## Requisitos Não-Funcionais

### Performance
- Tempo de resposta < 300ms (percentil 95)
- Suporte a 100 requisições/segundo
- Cache para listagens de hotéis (TTL: 5 minutos)

### Segurança
- CORS configurado para domínios autorizados
- Rate limiting: 100 requisições/minuto por IP
- Validação de todos os parâmetros de entrada
- Proteção contra SQL injection

### Disponibilidade
- SLA de 99.9% de uptime
- Health check endpoint: `GET /health`

### Escalabilidade
- Arquitetura stateless
- Suporte para horizontal scaling

---

## Requisitos de Filtros

### Filtro de Localização
- Busca parcial por nome da cidade (case-insensitive)
- Busca por nome do hotel (case-insensitive)

### Filtro de Preço
- Valores em Kwanzas Angolanos (AOA)
- Filtro por faixa (minPrice e maxPrice podem ser usados independentemente)

### Filtro de Avaliação
- Escala de 0 a 5
- Valores decimais suportados (ex: 4.7)

### Filtro de Hóspedes
- Verifica capacidade de quartos disponíveis
- Retorna hotel se PELO MENOS um quarto atender o número de hóspedes

### Filtro de Amenidades
- Operador AND (todas as amenidades devem estar presentes)
- Amenidades válidas: wifi, pool, gym, parking, restaurant, bar, spa, beach, concierge, air-conditioning, room-service

### Filtro de Categorias
- Operador OR (pelo menos uma categoria deve corresponder)
- Categorias válidas: hotel, pensao, luxury, resort, inn, budget, boutique, business

### Ordenação
- `price-asc`: Preço crescente
- `price-desc`: Preço decrescente
- `rating`: Avaliação decrescente (padrão)
- `distance`: Distância crescente

---

## Requisitos de Paginação

### Comportamento Padrão
- `page`: 1 (página inicial)
- `limit`: 10 (itens por página)
- Valores máximos: `page` sem limite, `limit` máximo de 50

### Metadados de Resposta
```json
{
  "meta": {
    "total": 25,        // Total de itens
    "page": 1,          // Página atual
    "perPage": 10,      // Itens por página
    "totalPages": 3     // Total de páginas
  }
}
```

### Casos de Borda
- `page` inválido (< 1): Retornar 400 Bad Request
- `limit` inválido (< 1): Usar valor padrão (10)
- Resultado vazio: Retornar array vazio com meta.total = 0

---

## Tratamento de Erros

### Formato de Resposta de Erro
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Mensagem em português"
  }
}
```

### Códigos de Erro

| Código | Status | Descrição |
|--------|--------|-----------|
| VALIDATION_ERROR | 400 | Parâmetros de entrada inválidos |
| NOT_FOUND | 404 | Recurso não encontrado |
| INTERNAL_ERROR | 500 | Erro interno do servidor |

### Mensagens de Erro (Português)
- `VALIDATION_ERROR`: "Parâmetros inválidos fornecidos"
- `NOT_FOUND`: "Hotel não encontrado"
- `INTERNAL_ERROR`: "Erro interno no servidor. Tente novamente mais tarde."

---

## Considerações Técnicas

### Stack Tecnológica Sugerida

#### Opção 1: Node.js/Express (Recomendado)
- Runtime: Node.js 18+
- Framework: Express.js
- ORM: Prisma ou TypeORM
- Banco de Dados: PostgreSQL
- Validação: Zod
- Testes: Jest

**Vantagens:**
- Mesma linguagem do frontend (JavaScript/TypeScript)
- Compatibilidade com a equipe atual
- Grande ecossistema

#### Opção 2: Python/FastAPI
- Runtime: Python 3.11+
- Framework: FastAPI
- ORM: SQLAlchemy
- Banco de Dados: PostgreSQL
- Validação: Pydantic
- Testes: pytest

**Vantagens:**
- Documentação automática (OpenAPI)
- Type hints nativos
- Performance assíncrona

### Estrutura de Banco de Dados

#### Tabela: hotels
```sql
CREATE TABLE hotels (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  location VARCHAR(255) NOT NULL,
  rating DECIMAL(2,1) NOT NULL,
  reviews INTEGER DEFAULT 0,
  price DECIMAL(10,2) NOT NULL,
  distance VARCHAR(50),
  image TEXT NOT NULL,
  description TEXT,
  category VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### Tabela: rooms
```sql
CREATE TABLE rooms (
  id VARCHAR(50) PRIMARY KEY,
  hotel_id INTEGER REFERENCES hotels(id),
  type VARCHAR(255) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  capacity INTEGER NOT NULL
);
```

#### Tabela: amenities (many-to-many)
```sql
CREATE TABLE hotel_amenities (
  hotel_id INTEGER REFERENCES hotels(id),
  amenity VARCHAR(50),
  PRIMARY KEY (hotel_id, amenity)
);
```

### Índices Recomendados
- `idx_hotels_location`: busca por localização
- `idx_hotels_price`: filtros de preço
- `idx_hotels_rating`: ordenação por avaliação
- `idx_rooms_hotel_id`: junção com quartos

---

## Dependências

### Bloqueia este Feature
Nenhuma dependência externa - pode ser desenvolvido independentemente.

### Bloqueado por este Feature
- FR-003: Reservas de Hotéis (requer ID válido de hotel)
- FR-004: Reviews de Hotéis (requer ID válido de hotel)
- FR-005: Favoritos (requer ID válido de hotel)

---

## Critérios de Aceitação do Projeto

### Funcional
- [x] GET /api/hotels retorna lista paginada
- [x] GET /api/hotels suporta todos os filtros especificados
- [x] GET /api/hotels/:id retorna detalhes do hotel
- [x] GET /api/hotels/:id retorna 404 para ID inválido
- [x] Tratamento adequado de erros com mensagens em português

### Não-Funcional
- [x] Tempo de resposta < 300ms (p95)
- [x] Documentação OpenAPI/Swagger completa
- [x] Testes unitários com cobertura > 80%
- [x] Testes de integração para endpoints
- [x] CI/CD configurado

### Qualidade
- [x] Código segue padrões do projeto
- [x] TypeScript types definidos
- [x] Logging estruturado implementado
- [x] Variáveis de ambiente configuradas

---

## Anexo: Lista de Amenidades Válidas

| ID | Nome | Descrição |
|----|------|-----------|
| wifi | Wi-Fi | Acesso à internet sem fio |
| pool | Piscina | Piscina no hotel |
| gym | Academia | Centro de fitness |
| parking | Estacionamento | Estacionamento disponível |
| restaurant | Restaurante | Restaurante no local |
| bar | Bar | Bar no local |
| spa | Spa | Serviços de spa |
| beach | Praia | Acesso à praia |
| concierge | Concierge | Serviço de concierge |
| air-conditioning | Ar Condicionado | Ar condicionado nos quartos |
| room-service | Room Service | Serviço de quarto |

## Anexo: Lista de Categorias Válidas

| ID | Nome | Descrição |
|----|------|-----------|
| hotel | Hotel | Hotel padrão |
| pensao | Pensão | Estadia por hora |
| luxury | Luxo | Hotel de luxo |
| resort | Resort | Resort completo |
| inn | Pousada | Pousada |
| budget | Econômico | Hotel econômico |
| boutique | Boutique | Hotel boutique |
| business | Negócios | Hotel para negócios |

---

**Versão:** 1.0
**Data de Criação:** 2026-05-09
**Data de Implementação:** 2026-05-10
**Prioridade:** Alta (Quick Implementation)
**Status:** ✅ Implementado
