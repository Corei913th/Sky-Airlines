# =========================================================
# Base image with Node.js 22 and corepack pnpm 11
# =========================================================
FROM node:22-alpine AS base
RUN corepack enable && corepack prepare pnpm@11.5.2 --activate
WORKDIR /app

# =========================================================
# Install dependencies & generate Prisma Client
# Build context is the repo root (monorepo): only api's own package.json and the shared
# contracts package's are copied here so pnpm can resolve the workspace without the rest
# of the repo (frontend's own dependencies are never installed into this image).
# =========================================================
FROM base AS dependencies
# Puppeteer's own Chromium build does not run on Alpine's musl libc: the runner stage installs Alpine's own instead.
ENV PUPPETEER_SKIP_DOWNLOAD=true
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY api/package.json ./api/package.json
COPY packages/contracts/package.json ./packages/contracts/package.json
RUN pnpm install --filter api... --frozen-lockfile
COPY api/prisma ./api/prisma
RUN pnpm --filter api exec prisma generate

# =========================================================
# Build the shared contracts package and the API, then materialize a
# self-contained deployable (pnpm's own mechanism for a monorepo package).
# =========================================================
FROM dependencies AS builder
COPY packages/contracts ./packages/contracts
COPY api ./api
RUN pnpm --filter @sky-airlines/contracts build \
 && pnpm --filter api build \
 && pnpm --filter api deploy --prod --legacy --prefer-offline /app/deployed-api
# The deployed folder has a fresh node_modules without the generated client. Run beside the schema, away from prisma.config.ts.
RUN cd /app/deployed-api/prisma && /app/api/node_modules/.bin/prisma generate --schema schema.prisma

# =========================================================
# Minimal production runtime image
# =========================================================
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

# E-ticket PDF: Alpine's own Chromium, driven by Puppeteer (its bundled build needs glibc).
RUN apk add --no-cache chromium
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser

# Security: Create non-root system group and user
RUN addgroup -S nodejs && adduser -S nestjs -G nodejs

# File storage: owned by the non-root user so it can create files under it at runtime (a mounted
# volume normally goes here in production; see docker-compose.yml).
RUN mkdir -p /app/storage && chown nestjs:nodejs /app/storage
ENV STORAGE_LOCAL_PATH=/app/storage

# Copy built dist, production node_modules (contracts included via the workspace deploy), and prisma schema
COPY --from=builder --chown=nestjs:nodejs /app/api/dist/src ./dist/src
COPY --from=builder --chown=nestjs:nodejs /app/deployed-api/node_modules ./node_modules
COPY --from=builder --chown=nestjs:nodejs /app/deployed-api/prisma ./prisma

USER nestjs

ARG PORT=5000
ENV PORT=${PORT}
EXPOSE ${PORT}

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:${PORT}/health || exit 1

CMD ["node", "dist/src/main.js"]
