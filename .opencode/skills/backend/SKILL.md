---
name: backend
description: Implement backend features (MirageJS models, routes, API)
---

# Backend Agent - Desenvolvimento Backend

## 🔧 Implementar Backend

Implementa apenas a parte de backend (API MirageJS).

## Como Usar

```
/backend <task breakdown file ou feature name>
```

## Exemplos

```
/backend pix-payment
```

```
/backend .claude/tasks/hotel-reviews.md
```

```
/backend Criar endpoints de favoritos
```

## O que o Backend Agent faz

- Cria modelos MirageJS
- Implementa rotas de API
- Adiciona validação
- Configura relacionamentos
- Cria factories e seeds
- Simula latência (400ms)

## O que é criado

```
src/mocks/
├── models/
│   └── [Feature].js
├── routes/
│   └── [feature].js (ou atualiza existentes)
├── factories/
│   └── [Feature]Factory.js
└── seeds/
    └── [feature]-seed.js
```

## Exemplo de Código

**Model**:
```javascript
export default Schema.extend({
  bookingId: belongsTo('booking'),
  amount: Number,
  status: String,
});
```

**Route**:
```javascript
server.post('/api/bookings/:id/pix', (schema, request) => {
  // Implementation
  return new Response(200, {}, pixPayment);
});
```

## Pré-requisitos

- Task breakdown com tarefas de backend
- Ou descrição da feature

## Próximos Passos

Após backend implementado, use:
- `/mobile` - Para implementar frontend
- `/qa` - Se frontend também está pronto

---

## 🏗️ Boas Práticas MirageJS

### Organização Modular

**Estrutura de arquivos** ([LogRocket](https://blog.logrocket.com/mocking-complex-apis-mirage-js/))
```
src/mocks/
├── server.ts              # Configuração central
├── models/                # Modelos de dados
│   ├── hotel.js
│   ├── booking.js
│   └── user.js
├── routes/                # Rotas organizadas por domínio
│   ├── hotels.js
│   ├── bookings.js
│   ├── auth.js
│   └── index.js           # Exporta todas
├── factories/             # Data factories
│   ├── hotel-factory.js
│   └── booking-factory.js
└── seeds/                 # Seed data
    ├── dev-seed.ts
    └── test-seed.ts
```

**Server configuration centralizada**
```typescript
// src/mocks/server.ts
import { createServer } from 'miragejs';
import * as hotelsRoutes from './routes/hotels';
import * as bookingsRoutes from './routes/bookings';
import * as authRoutes from './routes/auth';

export function makeServer({ environment = 'development' } = {}) {
  return createServer({
    environment,
    
    models: {
      hotel: Model,
      booking: Model,
      user: Model,
    },

    factories: {
      hotel: HotelFactory,
      booking: BookingFactory,
    },

    seeds(server) {
      if (environment === 'development') {
        devSeed(server);
      }
    },

    routes() {
      this.timing = 400; // 400ms de latência

      this.namespace = 'api';

      // Rotas por domínio
      hotelsRoutes.register(this);
      bookingsRoutes.register(this);
      authRoutes.register(this);

      // Rotas não encontradas
      this.passthrough();
    },
  });
}
```

### Models e Relationships

**Defina models com tipos claros**
```javascript
// src/mocks/models/hotel.js
import { Schema, Model } from 'miragejs';

export default Model.extend({
  // Relacionamentos
  city: belongsTo('city'),
  rooms: hasMany('room'),
  reviews: hasMany('review'),
  
  // Atributos
  name: String,
  description: String,
  thumbnail: String,
  images: [],
  rating: Number,
  basePrice: Number,
});
```

**Use relacionamentos apropriados**
```javascript
// src/mocks/models/booking.js
export default Model.extend({
  // belongsTo - muitos para um
  hotel: belongsTo('hotel'),
  user: belongsTo('user'),
  room: belongsTo('room'),
  
  // Atributos
  checkIn: Date,
  checkOut: Date,
  guests: Number,
  totalPrice: Number,
  status: String, // 'pending' | 'confirmed' | 'cancelled'
});
```

### Routes Organization

**Organize rotas por recurso** ([Medium Custom Routes](https://medium.com/swlh/custom-routes-with-mirage-js-3d0cc4124897))
```javascript
// src/mocks/routes/hotels.js
import { Response } from 'miragejs';

export function register(server) {
  // GET /api/hotels - Lista todos
  server.get('/hotels', (schema, request) => {
    const { city, category, minPrice } = request.queryParams;
    
    let hotels = schema.hotels.all();
    
    // Aplicar filtros
    if (city) {
      hotels = hotels.where({ cityId: city });
    }
    
    if (category) {
      hotels = hotels.filter(hotel => hotel.category === category);
    }
    
    return hotels.sort(hotel => hotel.rating).reverse();
  });

  // GET /api/hotels/:id - Detalhes
  server.get('/hotels/:id', (schema, request) => {
    const hotel = schema.hotels.find(request.params.id);
    
    if (!hotel) {
      return new Response(404, {}, { 
        error: 'Hotel não encontrado' 
      });
    }
    
    return hotel;
  });

  // POST /api/hotels - Criar (admin)
  server.post('/hotels', (schema, request) => {
    const attrs = JSON.parse(request.requestBody);
    
    // Validação básica
    if (!attrs.name || !attrs.basePrice) {
      return new Response(400, {}, { 
        error: 'Nome e preço são obrigatórios' 
      });
    }
    
    return schema.hotels.create(attrs);
  });

  // PATCH /api/hotels/:id - Atualizar
  server.patch('/hotels/:id', (schema, request) => {
    const hotel = schema.hotels.find(request.params.id);
    const attrs = JSON.parse(request.requestBody);
    
    if (!hotel) {
      return new Response(404, {}, { 
        error: 'Hotel não encontrado' 
      });
    }
    
    return hotel.update(attrs);
  });

  // DELETE /api/hotels/:id - Deletar
  server.delete('/hotels/:id', (schema, request) => {
    const hotel = schema.hotels.find(request.params.id);
    
    if (!hotel) {
      return new Response(404, {}, { 
        error: 'Hotel não encontrado' 
      });
    }
    
    hotel.destroy();
    return new Response(204);
  });
}
```

**Export e import de rotas**
```javascript
// src/mocks/routes/index.js
import * as hotelsRoutes from './hotels';
import * as bookingsRoutes from './bookings';
import * as authRoutes from './auth';
import * as reviewsRoutes from './reviews';

export function registerAll(server) {
  hotelsRoutes.register(server);
  bookingsRoutes.register(server);
  authRoutes.register(server);
  reviewsRoutes.register(server);
}
```

### Factories

**Use factories para dados dinâmicos** ([Smashing Magazine](https://www.smashingmagazine.com/2020/05/mirage-javascript-factories-fixtures-serializers/))
```javascript
// src/mocks/factories/hotel-factory.js
import { Factory } from 'miragejs';

export default Factory.extend({
  name(i) {
    // Sequencial: Hotel 1, Hotel 2, ...
    return `Hotel ${i + 1}`;
  },
  
  description() {
    // Lorem ipsum fixo ou array
    const descriptions = [
      'Hotel com vista para o mar',
      'Hotel no centro da cidade',
      'Hotel com piscina e spa',
    ];
    return descriptions[Math.floor(Math.random() * descriptions.length)];
  },
  
  thumbnail() {
    // URL de imagem consistente
    return 'https://example.com/hotel-thumb.jpg';
  },
  
  images() {
    // Array de imagens
    return [
      'https://example.com/hotel-1.jpg',
      'https://example.com/hotel-2.jpg',
      'https://example.com/hotel-3.jpg',
    ];
  },
  
  rating() {
    // Rating aleatório realista
    return Number((3 + Math.random() * 2).toFixed(1)); // 3.0 a 5.0
  },
  
  basePrice() {
    // Preço em range realista
    return Number((100 + Math.random() * 400).toFixed(2)); // 100-500
  },
  
  category: 'hotel',
  
  afterCreate(hotel, server) {
    // Criar relacionamentos após criação
    server.createList('room', 5, { hotel });
    server.createList('review', 10, { hotel });
  },
});
```

**Use factories com relacionamentos**
```javascript
// src/mocks/factories/booking-factory.js
export default Factory.extend({
  status: 'confirmed',
  
  guests: 2,
  
  checkIn() {
    // Data futura aleatória
    const days = Math.floor(Math.random() * 30);
    return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  },
  
  checkOut() {
    // 3-7 dias após check-in
    const duration = 3 + Math.floor(Math.random() * 5);
    return new Date(this.checkIn.getTime() + duration * 24 * 60 * 60 * 1000);
  },
  
  totalPrice() {
    // Calculado baseado em duração e preço do quarto
    const nights = Math.ceil(
      (this.checkOut - this.checkIn) / (1000 * 60 * 60 * 24)
    );
    return nights * 150; // Preço fixo por noite
  },
  
  afterCreate(booking, server) {
    // Criar payment relacionado
    server.create('payment', { booking });
  },
});
```

### Seeds

**Separe seeds de factories** ([OpenReplay](https://blog.openreplay.com/mocking-back-ends-for-react-apps-with-miragejs-jgb))
```typescript
// src/mocks/seeds/dev-seed.ts
import type { Server } from 'miragejs';

export function devSeed(server: Server) {
  // Criar dados base
  const saoPaulo = server.create('city', { name: 'São Paulo' });
  const rio = server.create('city', { name: 'Rio de Janeiro' });
  
  // Criar hotels com factories
  server.createList('hotel', 5, { city: saoPaulo, category: 'hotel' });
  server.createList('hotel', 3, { city: rio, category: 'pousada' });
  
  // Criar dados específicos para testes
  const testHotel = server.create('hotel', {
    name: 'Hotel Teste Completo',
    rating: 5.0,
    basePrice: 299.90,
  });
  
  // Bookings em vários estados
  server.create('booking', { 
    hotel: testHotel, 
    status: 'confirmed' 
  });
  server.create('booking', { 
    hotel: testHotel, 
    status: 'pending' 
  });
  server.create('booking', { 
    hotel: testHotel, 
    status: 'cancelled' 
  });
  
  // User para autenticação
  server.create('user', {
    email: 'test@example.com',
    password: 'password123', // Em produção, seria hash
    name: 'Usuário Teste',
  });
}
```

**Seed de testes específicos**
```typescript
// src/mocks/seeds/test-seed.ts
export function testSeed(server: Server) {
  // Dados consistentes para testes
  const hotel = server.create('hotel', {
    id: 'test-hotel-1',
    name: 'Hotel Para Teste',
    rating: 4.5,
  });
  
  server.create('room', {
    id: 'test-room-1',
    hotel,
    type: 'standard',
    price: 200,
  });
}
```

### Error Handling

**Retorne códigos HTTP apropriados**
```javascript
server.post('/api/bookings', (schema, request) => {
  try {
    const attrs = JSON.parse(request.requestBody);
    
    // Validação
    if (!attrs.hotelId) {
      return new Response(400, {}, { 
        error: 'hotelId é obrigatório',
        field: 'hotelId'
      });
    }
    
    if (!attrs.checkIn || !attrs.checkOut) {
      return new Response(400, {}, { 
        error: 'Datas são obrigatórias',
        field: 'dates'
      });
    }
    
    // Verificar disponibilidade
    const hotel = schema.hotels.find(attrs.hotelId);
    if (!hotel) {
      return new Response(404, {}, { 
        error: 'Hotel não encontrado' 
      });
    }
    
    // Criar booking
    const booking = schema.bookings.create(attrs);
    
    return new Response(201, {}, booking);
    
  } catch (error) {
    return new Response(500, {}, { 
      error: 'Erro interno do servidor' 
    });
  }
});
```

**Erros de autenticação**
```javascript
server.post('/api/auth/login', (schema, request) => {
  const { email, password } = JSON.parse(request.requestBody);
  
  const user = schema.users.findBy({ email });
  
  if (!user) {
    return new Response(401, {}, { 
      error: 'Credenciais inválidas' 
    });
  }
  
  if (user.password !== password) {
    return new Response(401, {}, { 
      error: 'Credenciais inválidas' 
    });
  }
  
  return {
    user: { 
      id: user.id, 
      email: user.email, 
      name: user.name 
    },
    token: `fake-jwt-${user.id}`, // Em prod, seria JWT real
  };
});
```

### Latency Simulation

**Simule latência realista**
```javascript
export function makeServer() {
  return createServer({
    routes() {
      // Latência padrão para todas as rotas
      this.timing = 400;
      
      // Latência específica para endpoints pesados
      this.get('/api/hotels/search', () => {
        // Busca pode ser mais lenta
      }, { timing: 800 });
      
      // Latência zero para testes
      if (this.environment === 'test') {
        this.timing = 0;
      }
    },
  });
}
```

### Data Mocking Patterns

**Use afterCreate para side effects**
```javascript
export default Factory.extend({
  afterCreate(booking, server) {
    // Criar notificação
    server.create('notification', {
      user: booking.user,
      type: 'booking_confirmed',
      message: `Sua reserva em ${booking.hotel.name} foi confirmada!`,
    });
    
    // Atualizar estatísticas do hotel
    const hotel = booking.hotel;
    hotel.update({
      totalBookings: hotel.totalBookings + 1,
    });
  },
});
```

**Serializers para formatar responses**
```javascript
import { Serializer } from 'miragejs';

// Formatar saída de hotels
export const HotelSerializer = Serializer.extend({
  embed: true,
  root: false,
  
  serialize(object, request) {
    // Remover campos internos
    const json = Serializer.prototype.serialize.call(this, object, request);
    
    if (json.hotels) {
      json.hotels = json.hotels.map(hotel => ({
        id: hotel.id,
        name: hotel.name,
        // Remover campos sensíveis ou internos
      }));
    }
    
    return json;
  },
});
```

### Authentication Mocking

**JWT auth simulado** ([LogRocket Auth Guide](https://blog.logrocket.com/mocking-complex-apis-mirage-js/))
```javascript
// Middleware simples de autenticação
function requireAuth(schema, request) {
  const authHeader = request.requestHeaders['Authorization'];
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return new Response(401, {}, { 
      error: 'Token não fornecido' 
    });
  }
  
  const token = authHeader.substring(7);
  const userId = token.replace('fake-jwt-', '');
  
  const user = schema.users.find(userId);
  
  if (!user) {
    return new Response(401, {}, { 
      error: 'Token inválido' 
    });
  }
  
  return user;
}

// Usar nas rotas protegidas
server.get('/api/bookings', (schema, request) => {
  const user = requireAuth(schema, request);
  
  if (user instanceof Response) {
    return user; // Erro de auth
  }
  
  return schema.bookings.where({ userId: user.id });
});
```

**Role-based access control**
```javascript
function requireRole(role) {
  return (schema, request) => {
    const user = requireAuth(schema, request);
    
    if (user instanceof Response) {
      return user;
    }
    
    if (user.role !== role) {
      return new Response(403, {}, { 
        error: 'Permissão insuficiente' 
      });
    }
    
    return user;
  };
}

// Rota apenas para admin
server.delete('/api/hotels/:id', (schema, request) => {
  const admin = requireRole('admin')(schema, request);
  
  if (admin instanceof Response) {
    return admin;
  }
  
  // Deletar hotel...
});
```

### Testing Patterns

**Helpers para testes**
```typescript
// src/mocks/test-helpers.ts
export function createTestScenario(server: Server) {
  const user = server.create('user', { email: 'test@example.com' });
  const hotel = server.create('hotel', { name: 'Hotel Teste' });
  const booking = server.create('booking', { user, hotel });
  
  return { user, hotel, booking };
}

export function createErrorResponse(message: string, status = 400) {
  return new Response(status, {}, { error: message });
}
```

---

## Exemplo Completo: Feature de Reviews

**Model** (`src/mocks/models/review.js`):
```javascript
import { Model } from 'miragejs';

export default Model.extend({
  hotel: belongsTo(),
  user: belongsTo(),
  
  rating: Number,
  comment: String,
  createdAt: Date,
});
```

**Factory** (`src/mocks/factories/review-factory.js`):
```javascript
import { Factory } from 'miragejs';

export default Factory.extend({
  rating() {
    return Math.floor(1 + Math.random() * 5); // 1-5
  },
  
  comment() {
    const comments = [
      'Ótima experiência!',
      'Hotel muito bom',
      'Atendimento excelente',
      'Recomendo',
    ];
    return comments[Math.floor(Math.random() * comments.length)];
  },
  
  createdAt() {
    // Últimos 6 meses
    const days = Math.floor(Math.random() * 180);
    return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  },
});
```

**Routes** (`src/mocks/routes/reviews.js`):
```javascript
import { Response } from 'miragejs';

export function register(server) {
  // GET /api/hotels/:id/reviews
  server.get('/hotels/:id/reviews', (schema, request) => {
    const hotel = schema.hotels.find(request.params.id);
    
    if (!hotel) {
      return new Response(404, {}, { 
        error: 'Hotel não encontrado' 
      });
    }
    
    return hotel.reviews.sort(r => r.createdAt).reverse();
  });
  
  // POST /api/hotels/:id/reviews
  server.post('/hotels/:id/reviews', (schema, request) => {
    const hotel = schema.hotels.find(request.params.id);
    const attrs = JSON.parse(request.requestBody);
    
    if (!hotel) {
      return new Response(404, {}, { 
        error: 'Hotel não encontrado' 
      });
    }
    
    if (!attrs.rating || !attrs.comment) {
      return new Response(400, {}, { 
        error: 'Rating e comentário são obrigatórios' 
      });
    }
    
    const review = server.create('review', {
      hotel,
      user: schema.users.first(), // Simplificado
      ...attrs,
      createdAt: new Date(),
    });
    
    // Atualizar rating do hotel
    const reviews = hotel.reviews;
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    hotel.update({ rating: Number(avgRating.toFixed(1)) });
    
    return new Response(201, {}, review);
  });
  
  // DELETE /api/reviews/:id
  server.delete('/reviews/:id', (schema, request) => {
    const review = schema.reviews.find(request.params.id);
    
    if (!review) {
      return new Response(404, {}, { 
        error: 'Review não encontrada' 
      });
    }
    
    review.destroy();
    return new Response(204);
  });
}
```

**Seed** (`src/mocks/seeds/dev-seed.ts`):
```typescript
export function devSeed(server: Server) {
  const hotels = server.createList('hotel', 10);
  
  // Adicionar reviews para cada hotel
  hotels.forEach(hotel => {
    const reviewCount = 5 + Math.floor(Math.random() * 20);
    server.createList('review', reviewCount, { hotel });
  });
}
```

---

## Referências Úteis

- [MirageJS Official Documentation](https://miragejs.com/docs/workflow-tips/)
- [Mocking Complex APIs with Mirage JS - LogRocket](https://blog.logrocket.com/mocking-complex-apis-mirage-js/)
- [Mirage JS Deep Dive - Smashing Magazine](https://www.smashingmagazine.com/2020/05/mirage-javascript-factories-fixtures-serializers/)
- [Custom Routes With Mirage JS - Medium](https://medium.com/swlh/custom-routes-with-mirage-js-3d0cc4124897)
