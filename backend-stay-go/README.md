# StayGo Hotels API

Backend API for StayGo Hotel Booking App - A RESTful API built with NestJS, Prisma, and PostgreSQL.

## Tech Stack

- **Runtime**: Node.js 20 LTS
- **Framework**: NestJS
- **ORM**: Prisma
- **Database**: PostgreSQL 16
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

- Node.js 20 or higher
- PostgreSQL 16 or higher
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
# Generate Prisma Client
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
docker-compose -f docker/docker-compose.yml up
```

### Build Docker Image
```bash
docker build -f docker/Dockerfile -t staygo-api .
```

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
│   ├── Dockerfile          # Docker image
│   └── docker-compose.yml # Docker Compose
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
