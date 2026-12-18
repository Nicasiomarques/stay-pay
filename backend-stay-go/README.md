# StayGo Hotels API

Backend API for StayGo Hotel Booking App - A RESTful API built with NestJS, Prisma, and PostgreSQL.

## Tech Stack

- **Runtime**: Node.js 26 LTS (see `.nvmrc`)
- **Framework**: NestJS
- **ORM**: Prisma 7 (`prisma-client` generator + `@prisma/adapter-pg`)
- **Database**: PostgreSQL 19
- **Validation**: class-validator + class-transformer
- **Caching**: node-cache (local in-memory)
- **Documentation**: Swagger/OpenAPI
- **Testing**: Jest

## Features

- Hotel listing with filters (location, price, rating, amenities, categories)
- Hotel detail endpoint
- Pagination support
- Pensão (hourly booking) support
- Local in-memory caching
- Rate limiting
- Structured logging
- Health check endpoint
- API documentation with Swagger

## Prerequisites

- Node.js 26 or higher
- PostgreSQL 16 or higher (Docker Compose uses 19)
- npm or pnpm

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your database credentials
```

4. Initialize database:
```bash
# Generate Prisma Client (into src/generated/prisma, gitignored)
npx prisma generate

# Run migrations
npx prisma migrate dev

# Seed database
npm run prisma:seed
```

## Development

Start the development server:
```bash
npm run start:dev
```

The API will be available at `http://localhost:3000`

## API Documentation

Once the server is running, access Swagger documentation at:
- Swagger UI: http://localhost:3000/api/docs
- Swagger JSON: http://localhost:3000/api/docs-json

## Available Endpoints

### Health
- `GET /health` - Health check endpoint

### Hotels
- `GET /api/hotels` - List all hotels with filters
- `GET /api/hotels/:id` - Get hotel details by ID

### Query Parameters (for /api/hotels)

| Parameter | Type | Description | Default |
|-----------|------|-------------|---------|
| location | string | Search by city or hotel name | - |
| minPrice | number | Minimum price (AOA) | - |
| maxPrice | number | Maximum price (AOA) | - |
| minRating | number | Minimum rating (0-5) | - |
| guests | number | Minimum guest capacity | - |
| amenities | string[] | Filter by amenities | - |
| categories | string[] | Filter by categories | - |
| sortBy | string | Sort order (price-asc, price-desc, rating, distance) | rating |
| page | number | Page number | 1 |
| limit | number | Items per page (max 50) | 10 |

## Example Requests

### List all hotels
```bash
curl http://localhost:3000/api/hotels
```

### Filter by location
```bash
curl http://localhost:3000/api/hotels?location=Luanda
```

### Filter by price range
```bash
curl http://localhost:3000/api/hotels?minPrice=10000&maxPrice=50000
```

### Filter by rating
```bash
curl http://localhost:3000/api/hotels?minRating=4.5
```

### Filter by amenities
```bash
curl http://localhost:3000/api/hotels?amenities=wifi,pool
```

### Get hotel details
```bash
curl http://localhost:3000/api/hotels/1
```

## Testing

Run unit tests:
```bash
npm test
```

Run tests with coverage:
```bash
npm run test:cov
```

Run E2E tests:
```bash
npm run test:e2e
```

## Docker

### Using Docker Compose (Development)
```bash
# JWT_SECRET is read from your shell or .env
docker compose up --build
```
A one-shot `migrate` service (Dockerfile target `migrate`, has the Prisma CLI) runs
`prisma migrate deploy` and exits; the `api` service starts only after it completed successfully.

### Build Docker Images
```bash
docker build -f docker/Dockerfile -t staygo-api .                            # runtime (default target, ~375 MB)
docker build -f docker/Dockerfile --target migrate -t staygo-api-migrate .  # migrations (one-shot)
docker run --rm -e DATABASE_URL=... staygo-api-migrate                      # before starting a new api version
```
The runtime image only has production dependencies and `dist/` (with the generated Prisma client);
the `prisma` CLI is a devDependency.

### Upgrading the local Postgres volume (16 → 19)
The `db` service now runs `postgres:19-alpine`, and Postgres 18+ images keep data in
`/var/lib/postgresql/<major>/docker` (the volume is mounted at `/var/lib/postgresql`).
A data directory created by Postgres 16 cannot be opened by 19: either dump and restore
(`pg_dumpall` on the old container, then `psql -f` into the new one) or start from a new,
empty volume (`docker compose down -v`, then migrate and seed again).

## Database

### Open Prisma Studio (GUI)
```bash
npm run prisma:studio
```

### Create Migration
```bash
npx prisma migrate dev --name migration_name
```

### Reset Database
```bash
npx prisma migrate reset
```

## Project Structure

```
backend/
├── prisma/
│   ├── schema.prisma      # Prisma schema
│   ├── migrations/         # Database migrations
│   └── seed.ts            # Seed data
├── src/
│   ├── config/
│   │   ├── prisma/        # Prisma configuration
│   │   └── cache/         # Cache configuration
│   ├── common/
│   │   ├── filters/        # Exception filters
│   │   └── interceptors/  # Request/response interceptors
│   ├── modules/
│   │   ├── health/        # Health check module
│   │   └── hotels/        # Hotels module
│   ├── utils/             # Utility functions
│   ├── app.module.ts       # Root module
│   └── main.ts            # Application entry point
├── test/
│   ├── e2e/               # E2E tests
│   └── jest-e2e.json     # E2E test configuration
├── docker/
│   └── Dockerfile          # Docker image (multi-stage, node:26-alpine)
├── docker-compose.yml      # Docker Compose (api + db)
├── prisma.config.ts        # Prisma CLI config (datasource URL, migrations, seed)
└── package.json
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| NODE_ENV | Environment (development/production) | development |
| PORT | Server port | 3000 |
| DATABASE_URL | PostgreSQL connection string | - |
| ALLOWED_ORIGINS | CORS allowed origins | * |
| LOG_LEVEL | Logging level | debug |
| API_VERSION | API version | 1.0.0 |
| CACHE_TTL | Cache TTL in seconds | 300 |

## Contributing

1. Create a feature branch
2. Make your changes
3. Run tests and linting
4. Submit a pull request

## License

MIT
