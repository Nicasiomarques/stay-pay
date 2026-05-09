---
name: backend-real
description: Implement backend features (NestJS, Prisma, PostgreSQL)
---

# Backend Agent - NestJS Real Implementation

## 🔧 Implementar Backend Real

Implementa backend com NestJS, Prisma ORM e PostgreSQL (não mocks).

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

- Cria módulos NestJS
- Implementa controllers, services, repositories
- Define schema Prisma
- Cria migrations
- Implementa validação com class-validator
- Configura autenticação JWT
- Implementa tratamento de erros
- Cria testes unitários e e2e

## O que é criado

```
src/
├── modules/
│   └── [feature]/
│       ├── [feature].module.ts
│       ├── [feature].controller.ts
│       ├── [feature].service.ts
│       ├── [feature].repository.ts
│       ├── dto/
│       │   ├── create-[feature].dto.ts
│       │   └── update-[feature].dto.ts
│       └── [feature].spec.ts
prisma/
├── schema.prisma
└── migrations/
```

## Pré-requisitos

- Task breakdown com tarefas de backend
- Ou descrição da feature

## Próximos Passos

Após backend implementado, use:
- `/mobile` - Para implementar frontend
- `/qa` - Para testar e validar

---

## 🏗️ Boas Práticas NestJS

### Estrutura de Projeto

**Organização Modular** ([Encore.dev](https://encore.dev/articles/nestjs-project-structure-best-practices))
```
src/
├── modules/              # Feature modules
│   ├── auth/
│   ├── users/
│   ├── hotels/
│   ├── bookings/
│   └── payments/
├── common/               # Shared code
│   ├── decorators/
│   ├── filters/
│   ├── guards/
│   ├── interceptors/
│   ├── pipes/
│   └── dto/
├── config/               # Configuration
│   ├── database.config.ts
│   ├── jwt.config.ts
│   └── app.config.ts
├── database/             # Database
│   ├── prisma.service.ts
│   └── migrations/
├── main.ts               # Entry point
└── app.module.ts         # Root module
```

**Clean Architecture** ([DEV.to](https://dev.to/kubabuilds/clean-architecture-in-nestjs-a-practical-guide-101p))
```
┌─────────────────────────────────────┐
│         Presentation Layer          │
│   (Controllers, DTOs, Validators)   │
├─────────────────────────────────────┤
│          Business Logic Layer       │
│         (Services, Use Cases)       │
├─────────────────────────────────────┤
│         Data Access Layer           │
│    (Repositories, Prisma ORM)       │
└─────────────────────────────────────┘
```

### Modules Pattern

**Feature Module Structure**
```typescript
// src/modules/hotels/hotels.module.ts
import { Module } from '@nestjs/common';
import { HotelsController } from './hotels.controller';
import { HotelsService } from './hotels.service';
import { HotelsRepository } from './hotels.repository';
import { PrismaModule } from '../database/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [HotelsController],
  providers: [
    HotelsService,
    HotelsRepository,
  ],
  exports: [HotelsService, HotelsRepository],
})
export class HotelsModule {}
```

**Controller Pattern**
```typescript
// src/modules/hotels/hotels.controller.ts
import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Param, 
  Query,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { HotelsService } from './hotels.service';
import { CreateHotelDto } from './dto/create-hotel.dto';
import { CacheInterceptor } from '@nestjs/cache-manager';

@Controller('hotels')
@UseGuards(JwtAuthGuard)
export class HotelsController {
  constructor(private readonly hotelsService: HotelsService) {}

  @Get()
  @UseInterceptors(CacheInterceptor)
  findAll(@Query() query: FindAllHotelsDto) {
    return this.hotelsService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.hotelsService.findOne(id);
  }

  @Post()
  create(@Body() createHotelDto: CreateHotelDto) {
    return this.hotelsService.create(createHotelDto);
  }
}
```

**Service Pattern**
```typescript
// src/modules/hotels/hotels.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { HotelsRepository } from './hotels.repository';
import { CreateHotelDto } from './dto/create-hotel.dto';
import { UpdateHotelDto } from './dto/update-hotel.dto';

@Injectable()
export class HotelsService {
  constructor(private readonly hotelsRepository: HotelsRepository) {}

  async findAll(filters: FindAllHotelsDto) {
    return this.hotelsRepository.findAll(filters);
  }

  async findOne(id: string) {
    const hotel = await this.hotelsRepository.findOne(id);
    if (!hotel) {
      throw new NotFoundException(`Hotel ${id} not found`);
    }
    return hotel;
  }

  async create(dto: CreateHotelDto) {
    return this.hotelsRepository.create(dto);
  }

  async update(id: string, dto: UpdateHotelDto) {
    const hotel = await this.findOne(id);
    return this.hotelsRepository.update(id, dto);
  }

  async remove(id: string) {
    await this.findOne(id); // Verifica existência
    return this.hotelsRepository.remove(id);
  }
}
```

**Repository Pattern**
```typescript
// src/modules/hotels/hotels.repository.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { Hotel } from '@prisma/client';

@Injectable()
export class HotelsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(filters: FindAllHotelsDto): Promise<Hotel[]> {
    return this.prisma.hotel.findMany({
      where: this.buildWhereClause(filters),
      include: { city: true, rooms: true },
    });
  }

  async findOne(id: string): Promise<Hotel | null> {
    return this.prisma.hotel.findUnique({
      where: { id },
      include: { 
        city: true, 
        rooms: true,
        reviews: true,
      },
    });
  }

  async create(data: CreateHotelDto): Promise<Hotel> {
    return this.prisma.hotel.create({ 
      data,
      include: { city: true },
    });
  }

  async update(id: string, data: UpdateHotelDto): Promise<Hotel> {
    return this.prisma.hotel.update({
      where: { id },
      data,
      include: { city: true },
    });
  }

  async remove(id: string): Promise<Hotel> {
    return this.prisma.hotel.delete({ 
      where: { id } 
    });
  }

  private buildWhereClause(filters: FindAllHotelsDto) {
    const where: any = {};
    
    if (filters.cityId) where.cityId = filters.cityId;
    if (filters.category) where.category = filters.category;
    if (filters.minPrice) {
      where.basePrice = { gte: filters.minPrice };
    }
    if (filters.maxPrice) {
      where.basePrice = { 
        ...(where.basePrice || {}), 
        lte: filters.maxPrice 
      };
    }
    
    return where;
  }
}
```

### Dependency Injection

**PrismaService Global** ([NestJS Docs](https://docs.nestjs.com/recipes/prisma))
```typescript
// src/database/prisma.service.ts
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService 
  extends PrismaClient 
  implements OnModuleInit, OnModuleDestroy 
{
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
```

**PrismaModule**
```typescript
// src/database/prisma.module.ts
import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
```

### DTOs e Validação

**DTO com class-validator**
```typescript
// src/modules/hotels/dto/create-hotel.dto.ts
import { 
  IsString, 
  IsNumber, 
  Min, 
  Max,
  IsOptional,
  IsEnum,
  IsUrl,
} from 'class-validator';

export class CreateHotelDto {
  @IsString()
  name: string;

  @IsString()
  description: string;

  @IsUrl()
  thumbnail: string;

  @IsString()
  cityId: string;

  @IsNumber()
  @Min(0)
  @Max(5)
  rating: number;

  @IsNumber()
  @Min(0)
  basePrice: number;

  @IsEnum(['hotel', 'pousada', 'resort'])
  @IsOptional()
  category?: 'hotel' | 'pousada' | 'resort';
}
```

**Update DTO com PartialType**
```typescript
// src/modules/hotels/dto/update-hotel.dto.ts
import { PartialType } from '@nestjs/mapped-types';
import { CreateHotelDto } from './create-hotel.dto';

export class UpdateHotelDto extends PartialType(CreateHotelDto) {}
```

**Query DTO**
```typescript
// src/modules/hotels/dto/find-all-hotels.dto.ts
import { 
  IsString, 
  IsNumber, 
  IsOptional,
  IsEnum,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class FindAllHotelsDto {
  @IsString()
  @IsOptional()
  cityId?: string;

  @IsEnum(['hotel', 'pousada', 'resort'])
  @IsOptional()
  category?: string;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  minPrice?: number;

  @isNumber()
  @IsOptional()
  @Type(() => Number)
  maxPrice?: number;
}
```

### Error Handling

**Exception Filters**
```typescript
// src/common/filters/prisma.exception.filter.ts
import { 
  ExceptionFilter, 
  Catch, 
  ArgumentsHost, 
  HttpStatus 
} from '@nestjs/common';
import { Prisma } from '@prisma/client';

@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  catch(exception: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();

    const status = this.getStatus(exception.code);
    const message = this.getMessage(exception.code);

    response.status(status).json({
      statusCode: status,
      message,
      error: exception.meta,
    });
  }

  private getStatus(code: string): number {
    switch (code) {
      case 'P2002': return HttpStatus.CONFLICT; // Unique constraint
      case 'P2025': return HttpStatus.NOT_FOUND; // Record not found
      case 'P2003': return HttpStatus.BAD_REQUEST; // Foreign key constraint
      default: return HttpStatus.INTERNAL_SERVER_ERROR;
    }
  }

  private getMessage(code: string): string {
    switch (code) {
      case 'P2002': return 'Resource already exists';
      case 'P2025': return 'Resource not found';
      case 'P2003': return 'Invalid reference';
      default: return 'Database error';
    }
  }
}

// Uso no main.ts
app.useGlobalFilters(new PrismaExceptionFilter());
```

**Custom Exceptions**
```typescript
// src/common/exceptions/business-logic.exception.ts
import { HttpException, HttpStatus } from '@nestjs/common';

export class BusinessLogicException extends HttpException {
  constructor(message: string, status = HttpStatus.BAD_REQUEST) {
    super(
      {
        statusCode: status,
        message,
        error: 'Business Logic Error',
      },
      status,
    );
  }
}

// Uso
if (hotel.rooms.length === 0) {
  throw new BusinessLogicException(
    'Cannot book hotel with no available rooms'
  );
}
```

---

## 🗄️ Boas Práticas Prisma + PostgreSQL

### Schema Design

**schema.prisma** ([Prisma Best Practices](https://www.prisma.io/docs/orm/more/best-practices))
```prisma
// prisma/schema.prisma

generator client {
  provider        = "prisma-client-js"
  previewFeatures = ["fullTextSearch", "fullTextIndex"]
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// Enums para type safety
enum UserRole {
  USER
  ADMIN
}

enum BookingStatus {
  PENDING
  CONFIRMED
  CANCELLED
  COMPLETED
}

enum PaymentStatus {
  PENDING
  APPROVED
  REJECTED
  EXPIRED
}

enum PaymentMethod {
  CREDIT_CARD
  PIX
  BANK_SLIP
}

// Model User
model User {
  id        String   @id @default(uuid())
  email     String   @unique
  name      String
  password  String   // Hashed
  role      UserRole @default(USER)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  // Relations
  bookings  Booking[]
  reviews   Review[]
  favorites Favorite[]

  @@map("users")
  @@index([email])
}

// Model City
model City {
  id          String   @id @default(uuid())
  name        String
  state       String
  country     String   @default("Brasil")
  createdAt   DateTime @default(now())

  // Relations
  hotels      Hotel[]

  @@map("cities")
  @@index([state])
}

// Model Hotel
model Hotel {
  id          String   @id @default(uuid())
  name        String
  description String   @db.Text
  thumbnail   String   @db.VarChar(500)
  images      String[] @db.Text[]
  rating      Decimal  @db.Decimal(2, 1)
  basePrice   Decimal  @db.Decimal(10, 2)
  category    String
  cityId      String
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  // Relations
  city        City       @relation(fields: [cityId], references: [id], onDelete: Cascade)
  rooms       Room[]
  reviews     Review[]
  favorites   Favorite[]

  @@map("hotels")
  @@index([cityId])
  @@index([category])
  @@index([rating])
}

// Model Room
model Room {
  id          String   @id @default(uuid())
  number      String
  type        String
  capacity    Int
  price       Decimal  @db.Decimal(10, 2)
  hotelId     String
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  // Relations
  hotel       Hotel    @relation(fields: [hotelId], references: [id], onDelete: Cascade)
  bookings    Booking[]

  @@map("rooms")
  @@index([hotelId])
}

// Model Booking
model Booking {
  id              String        @id @default(uuid())
  checkIn         DateTime
  checkOut        DateTime
  guests          Int
  totalPrice      Decimal       @db.Decimal(10, 2)
  status          BookingStatus @default(PENDING)
  bookingType     String        @default("nightly") // 'nightly' | 'hourly'
  hourlyDuration  Int?
  userId          String
  hotelId         String
  roomId          String
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt

  // Relations
  user            User          @relation(fields: [userId], references: [id], onDelete: Cascade)
  hotel           Hotel         @relation(fields: [hotelId], references: [id], onDelete: Cascade)
  room            Room          @relation(fields: [roomId], references: [id], onDelete: Cascade)
  payments        Payment[]

  @@map("bookings")
  @@index([userId])
  @@index([hotelId])
  @@index([status])
  @@index([checkIn, checkOut])
}

// Model Payment
model Payment {
  id              String        @id @default(uuid())
  amount          Decimal       @db.Decimal(10, 2)
  status          PaymentStatus @default(PENDING)
  method          PaymentMethod
  pixQrCode       String?       @db.Text
  pixExpiresAt    DateTime?
  approvedAt      DateTime?
  bookingId       String
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt

  // Relations
  booking         Booking       @relation(fields: [bookingId], references: [id], onDelete: Cascade)

  @@map("payments")
  @@index([bookingId])
  @@index([status])
}

// Model Review
model Review {
  id          String   @id @default(uuid())
  rating      Int
  comment     String   @db.Text
  userId      String
  hotelId     String
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  // Relations
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  hotel       Hotel    @relation(fields: [hotelId], references: [id], onDelete: Cascade)

  @@map("reviews")
  @@index([hotelId])
  @@index([rating])
}

// Model Favorite
model Favorite {
  id          String   @id @default(uuid())
  userId      String
  hotelId     String
  createdAt   DateTime @default(now())

  // Relations
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  hotel       Hotel    @relation(fields: [hotelId], references: [id], onDelete: Cascade)

  @@unique([userId, hotelId])
  @@map("favorites")
  @@index([userId])
  @@index([hotelId])
}
```

### Migrations

**Workflow de Migrations** ([Prisma Migrate Mental Model](https://www.prisma.io/docs/orm/prisma-migrate/understanding-prisma-migrate/mental-model))
```bash
# 1. Modificar schema.prisma
# 2. Criar migration
npx prisma migrate dev --name add_hotel_category

# 3. Aplicar em produção
npx prisma migrate deploy

# 4. Resetar (cuidado - apaga dados)
npx prisma migrate reset

# 5. Gerar cliente
npx prisma generate

# 6. Visualizar
npx prisma studio
```

**Migration Best Practices**
```bash
# Sempre revisar migration antes de aplicar
npx prisma migrate dev --create-only --name feature_name

# Revisar arquivo em prisma/migrations/

# Então aplicar
npx prisma migrate dev

# Em produção, sempre testar em shadow database
npx prisma migrate deploy --shadow-database-url=$SHADOW_DATABASE_URL
```

**Seed Data**
```typescript
// prisma/seeds.ts
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // Criar cidades
  const saoPaulo = await prisma.city.upsert({
    where: { id: 'sp' },
    update: {},
    create: {
      id: 'sp',
      name: 'São Paulo',
      state: 'SP',
    },
  });

  const rio = await prisma.city.upsert({
    where: { id: 'rj' },
    update: {},
    create: {
      id: 'rj',
      name: 'Rio de Janeiro',
      state: 'RJ',
    },
  });

  // Criar usuário admin
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@staygo.com' },
    update: {},
    create: {
      email: 'admin@staygo.com',
      name: 'Admin',
      password: hashedPassword,
      role: 'ADMIN',
    },
  });

  // Criar hotéis
  await prisma.hotel.create({
    data: {
      name: 'Grand Hotel São Paulo',
      description: 'Hotel de luxo no centro',
      thumbnail: 'https://example.com/hotel.jpg',
      images: ['https://example.com/1.jpg', 'https://example.com/2.jpg'],
      rating: 4.5,
      basePrice: 299.90,
      category: 'hotel',
      cityId: saoPaulo.id,
      rooms: {
        create: [
          { number: '101', type: 'standard', capacity: 2, price: 299.90 },
          { number: '102', type: 'deluxe', capacity: 3, price: 499.90 },
        ],
      },
    },
  });

  console.log('Seed completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

### Query Optimization

**Evitar N+1 Queries** ([Prisma Production Patterns](https://viprasol.com/blog/prisma-production-patterns/))
```typescript
// ❌ Ruim - N+1 queries
const hotels = await prisma.hotel.findMany();
for (const hotel of hotels) {
  const reviews = await prisma.review.findMany({ // Query extra por hotel
    where: { hotelId: hotel.id }
  });
}

// ✅ Bom - Include em uma query
const hotels = await prisma.hotel.findMany({
  include: {
    reviews: true,
  },
});
```

**Seleção de Campos**
```typescript
// ✅ Bom - Apenas campos necessários
const hotels = await prisma.hotel.findMany({
  select: {
    id: true,
    name: true,
    thumbnail: true,
    basePrice: true,
    rating: true,
  },
});
```

**Paginação**
```typescript
async findAll(page: number = 1, limit: number = 20) {
  const skip = (page - 1) * limit;
  
  const [hotels, total] = await Promise.all([
    this.prisma.hotel.findMany({
      skip,
      take: limit,
      include: { city: true },
    }),
    this.prisma.hotel.count(),
  ]);
  
  return {
    data: hotels,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}
```

**Transações**
```typescript
async createBooking(dto: CreateBookingDto) {
  return await this.prisma.$transaction(async (tx) => {
    // Verificar disponibilidade
    const booking = await tx.booking.findFirst({
      where: {
        roomId: dto.roomId,
        status: { in: ['PENDING', 'CONFIRMED'] },
        OR: [
          {
            checkIn: { lte: dto.checkOut },
            checkOut: { gte: dto.checkIn },
          },
        ],
      },
    });

    if (booking) {
      throw new BusinessLogicException('Room not available');
    }

    // Criar booking
    const newBooking = await tx.booking.create({
      data: dto,
    });

    // Criar payment
    await tx.payment.create({
      data: {
        bookingId: newBooking.id,
        amount: dto.totalPrice,
        method: dto.paymentMethod,
      },
    });

    return newBooking;
  });
}
```

---

## 🔐 Boas Práticas de Segurança

### Autenticação JWT

**AuthService**
```typescript
// src/modules/auth/auth.service.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);
    
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const { password: _, ...result } = user;
    return result;
  }

  async login(user: any) {
    const payload = { 
      email: user.email, 
      sub: user.id,
      role: user.role,
    };

    return {
      access_token: this.jwtService.sign(payload),
      refresh_token: this.jwtService.sign(payload, {
        expiresIn: '7d',
      }),
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    };
  }

  async refresh(token: string) {
    try {
      const payload = this.jwtService.verify(token);
      const user = await this.usersService.findOne(payload.sub);
      
      return this.login(user);
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }
}
```

**JWT Guard**
```typescript
// src/modules/auth/guards/jwt-auth.guard.ts
import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(
      'isPublic',
      [context.getHandler(), context.getClass()],
    );

    if (isPublic) {
      return true;
    }

    return super.canActivate(context);
  }
}
```

**Roles Guard**
```typescript
// src/common/guards/roles.guard.ts
import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      'roles',
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();
    
    return requiredRoles.some((role) => user.role === role);
  }
}

// Uso
@Post()
@Roles('ADMIN')
createHotel(@Body() dto: CreateHotelDto) {
  return this.hotelsService.create(dto);
}
```

### Configuração JWT

**jwt.config.ts**
```typescript
// src/config/jwt.config.ts
export const jwtConfig = {
  secret: process.env.JWT_SECRET || 'change-this-secret',
  accessTokenExpiresIn: '15m',
  refreshTokenExpiresIn: '7d',
};
```

**.env.example**
```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/staygo?schema=public"

# JWT
JWT_SECRET="your-super-secret-key-min-32-chars"

# App
PORT=3000
NODE_ENV="development"

# CORS
CORS_ORIGINS="http://localhost:8081,http://localhost:19006"
```

---

## 🧪 Boas Práticas de Testes

### Unit Tests

**Service Test**
```typescript
// src/modules/hotels/hotels.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { HotelsService } from './hotels.service';
import { HotelsRepository } from './hotels.repository';
import { NotFoundException } from '@nestjs/common';

describe('HotelsService', () => {
  let service: HotelsService;
  let repository: HotelsRepository;

  const mockHotel = {
    id: '1',
    name: 'Test Hotel',
    description: 'Test',
    thumbnail: 'test.jpg',
    rating: 4.5,
    basePrice: 299.90,
    cityId: 'sp',
  };

  const mockRepository = {
    findOne: jest.fn(),
    findAll: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HotelsService,
        {
          provide: HotelsRepository,
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<HotelsService>(HotelsService);
    repository = module.get<HotelsRepository>(HotelsRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findOne', () => {
    it('should return a hotel', async () => {
      mockRepository.findOne.mockResolvedValue(mockHotel);
      
      const result = await service.findOne('1');
      
      expect(result).toEqual(mockHotel);
      expect(repository.findOne).toHaveBeenCalledWith('1');
    });

    it('should throw NotFoundException if hotel not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);
      
      await expect(service.findOne('999')).rejects.toThrow(
        NotFoundException
      );
    });
  });
});
```

### E2E Tests

**E2E Test**
```typescript
// test/hotels.e2e-spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

describe('HotelsController (e2e)', () => {
  let app: INestApplication;
  let authToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // Login para obter token
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'test@example.com',
        password: 'password123',
      });

    authToken = response.body.access_token;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/hotels (GET)', () => {
    it('should return array of hotels', () => {
      return request(app.getHttpServer())
        .get('/hotels')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect(res => {
          expect(Array.isArray(res.body)).toBe(true);
        });
    });
  });

  describe('/hotels/:id (GET)', () => {
    it('should return a single hotel', () => {
      return request(app.getHttpServer())
        .get('/hotels/1')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect(res => {
          expect(res.body.id).toBe('1');
        });
    });

    it('should return 404 for non-existent hotel', () => {
      return request(app.getHttpServer())
        .get('/hotels/999999')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });
  });
});
```

---

## 📊 Boas Práticas de Performance

### Caching

**Redis Cache**
```typescript
// src/modules/hotels/hotels.controller.ts
import { CacheTtl } from '@nestjs/cache-manager';

@Controller('hotels')
export class HotelsController {
  @Get()
  @CacheTTL(60) // Cache por 60 segundos
  findAll() {
    return this.hotelsService.findAll();
  }

  @Get(':id')
  @CacheTTL(300) // Cache por 5 minutos
  findOne(@Param('id') id: string) {
    return this.hotelsService.findOne(id);
  }
}
```

### Database Connection Pooling

**Prisma Connection Pool**
```typescript
// prisma/schema.prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  
  // Connection pooling
  directUrl = env("DIRECT_URL") // Para migrations
}
```

**.env**
```env
# Connection string com pooling
DATABASE_URL="postgresql://user:password@localhost:5432/staygo?schema=public&connection_limit=10"
DIRECT_URL="postgresql://user:password@localhost:5432/staygo?schema=public"
```

---

## 📦 Exemplo Completo: Feature de Reviews

**Module**
```typescript
// src/modules/reviews/reviews.module.ts
@Module({
  imports: [PrismaModule],
  controllers: [ReviewsController],
  providers: [ReviewsService, ReviewsRepository],
  exports: [ReviewsService],
})
export class ReviewsModule {}
```

**DTO**
```typescript
// src/modules/reviews/dto/create-review.dto.ts
export class CreateReviewDto {
  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;

  @IsString()
  @MinLength(10)
  @MaxLength(500)
  comment: string;

  @IsString()
  hotelId: string;
}
```

**Service**
```typescript
// src/modules/reviews/reviews.service.ts
@Injectable()
export class ReviewsService {
  constructor(
    private repository: ReviewsRepository,
    private hotelsService: HotelsService,
  ) {}

  async create(userId: string, dto: CreateReviewDto) {
    // Verificar hotel existe
    await this.hotelsService.findOne(dto.hotelId);

    // Verificar se user já fez review
    const existing = await this.repository.findByUserAndHotel(
      userId,
      dto.hotelId
    );

    if (existing) {
      throw new BusinessLogicException('You already reviewed this hotel');
    }

    const review = await this.repository.create({
      ...dto,
      userId,
    });

    // Atualizar rating do hotel
    await this.updateHotelRating(dto.hotelId);

    return review;
  }

  private async updateHotelRating(hotelId: string) {
    const reviews = await this.repository.findByHotel(hotelId);
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

    await this.hotelsService.update(hotelId, {
      rating: Number(avgRating.toFixed(1)),
    });
  }
}
```

---

## Referências Úteis

- [NestJS Documentation](https://docs.nestjs.com/)
- [Prisma Best Practices](https://www.prisma.io/docs/orm/more/best-practices)
- [NestJS Prisma Recipe](https://docs.nestjs.com/recipes/prisma)
- [Clean Architecture NestJS](https://dev.to/kubabuilds/clean-architecture-in-nestjs-a-practical-guide-101p)
- [NestJS Production Architecture](https://medium.com/@bhagyarana80/nestjs-architecture-that-survived-real-production-traffic-d690fc6afefd)
