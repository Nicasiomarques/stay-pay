# syntax=docker/dockerfile:1
# Build context: backend-stay-go/ (docker build -f docker/Dockerfile .)

# ---- Stage 1: build (all dependencies, prisma generate, nest build) ----
FROM node:26-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json .npmrc ./
# Full install (devDependencies are needed for @nestjs/cli and TypeScript).
# Install scripts run only for the packages listed in package.json "allowScripts".
RUN npm ci

COPY tsconfig.json tsconfig.build.json nest-cli.json prisma.config.ts ./
COPY prisma ./prisma
COPY src ./src

# "prebuild" runs `prisma generate` (client into src/generated/prisma, compiled into dist/).
RUN npm run build

# ---- Stage 2: runtime (production dependencies only) ----
FROM node:26-alpine AS runtime

ENV NODE_ENV=production \
    PORT=3000

WORKDIR /app

COPY --chown=node:node package.json package-lock.json .npmrc ./
# Production deps include the prisma CLI (for `migrate deploy`) and @prisma/adapter-pg.
# Prisma 7 uses the pg driver adapter + a WASM query compiler: there is no native query engine;
# only the migration schema engine (linux-musl-openssl-3.0.x) is downloaded by @prisma/engines.
RUN npm ci --omit=dev && npm cache clean --force

COPY --chown=node:node --from=builder /app/dist ./dist
COPY --chown=node:node prisma.config.ts ./
COPY --chown=node:node prisma ./prisma

RUN mkdir -p logs && chown node:node logs /app

USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD wget -q --spider "http://localhost:${PORT:-3000}/api/v1/health" || exit 1

# Apply pending migrations, then start the API.
CMD ["sh", "-c", "node_modules/.bin/prisma migrate deploy && exec node dist/main.js"]
