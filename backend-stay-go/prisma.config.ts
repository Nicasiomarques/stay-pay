import 'dotenv/config';
import { defineConfig } from 'prisma/config';

// Prisma 7 no longer reads .env or the datasource URL from schema.prisma: both come from here.
// DATABASE_URL may be absent for `prisma generate` (e.g. Docker build), so it is not required.
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'ts-node prisma/seed.ts',
  },
  datasource: {
    url: process.env.DATABASE_URL,
  },
});
