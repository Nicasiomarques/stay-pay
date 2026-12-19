# syntax=docker/dockerfile:1
# Build context: backend-stay-go/ (docker build -f docker/Dockerfile .)
#
# Targets:
#   runtime (default, last stage) - the API: production deps + dist (with the generated Prisma client)
#   tools                         - one-shot, opt-in data import (prisma/import-hotels.ts)
#   migrate                       - one-shot `prisma migrate deploy` (has the Prisma CLI, which the
#                                   runtime image deliberately does not ship)

# ---- Stage 1: all dependencies (dev included: @nestjs/cli, TypeScript, prisma CLI) ----
FROM node:26-alpine AS deps

WORKDIR /app

COPY package.json package-lock.json .npmrc ./
# Install scripts run only for the packages listed in package.json "allowScripts".
RUN npm ci

# ---- Stage 2: build (prisma generate + nest build) ----
FROM deps AS builder

COPY tsconfig.json tsconfig.build.json nest-cli.json prisma.config.ts ./
COPY prisma ./prisma
COPY src ./src

# "prebuild" runs `prisma generate` (client into src/generated/prisma, compiled into dist/).
RUN npm run build

# ---- Stage 3: migrate (one-shot, used by docker-compose before the api starts) ----
FROM deps AS migrate

ENV NODE_ENV=production

COPY --chown=node:node prisma.config.ts ./
COPY --chown=node:node prisma ./prisma

USER node

CMD ["node_modules/.bin/prisma", "migrate", "deploy"]

# ---- Stage 3b: tools (one-shot data import, see prisma/import-hotels.ts; never deletes data) ----
FROM deps AS tools

ENV NODE_ENV=production

COPY tsconfig.json prisma.config.ts ./
COPY prisma ./prisma
RUN npx prisma generate && chown -R node:node /app/src

USER node

# Runs only when IMPORT_HOTELS=true, so a normal deploy is a no-op.
CMD ["sh", "-c", "if [ \"$IMPORT_HOTELS\" = true ]; then node_modules/.bin/ts-node prisma/import-hotels.ts; else echo 'IMPORT_HOTELS is not true: hotel import skipped'; fi"]

# ---- Stage 4: runtime (production dependencies only) ----
FROM node:26-alpine AS runtime

ENV NODE_ENV=production \
    PORT=3000

WORKDIR /app

COPY --chown=node:node package.json package-lock.json .npmrc ./
# No Prisma CLI / schema engine here: Prisma 7 runs queries through the pg driver adapter and a WASM
# query compiler bundled in @prisma/client; migrations run from the `migrate` target.
# --omit=optional: `prisma` and `typescript` are optional peers of @prisma/client / @nestjs/swagger, which
# npm would otherwise still install (lockfile "devOptional"); pg-cloudflare is the only other optional dep.
# The pruning drops source maps, the ESM runtime (the generated client is CJS) and the query compilers
# of databases we do not use (~50 MB).
RUN npm ci --omit=dev --omit=optional && npm cache clean --force \
 && find node_modules -name '*.map' -delete \
 && find node_modules/@prisma/client/runtime \( -name '*.mjs' -o -name '*sqlite*' -o -name '*mysql*' \
      -o -name '*cockroachdb*' -o -name '*sqlserver*' \) -delete

COPY --chown=node:node --from=builder /app/dist ./dist

RUN mkdir -p logs && chown node:node logs /app

USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD wget -q --spider "http://localhost:${PORT:-3000}/api/v1/health" || exit 1

CMD ["node", "dist/main.js"]
