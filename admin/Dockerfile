# Build context is the repo root, like api/Dockerfile: the app needs the shared contracts package.
FROM node:22-alpine AS base
RUN corepack enable && corepack prepare pnpm@11.5.2 --activate
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS builder
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY admin/package.json ./admin/package.json
COPY packages/contracts/package.json ./packages/contracts/package.json
RUN pnpm install --filter admin... --frozen-lockfile
COPY packages/contracts ./packages/contracts
COPY admin ./admin
ENV NEXT_OUTPUT=standalone
RUN pnpm --filter @sky-airlines/contracts build && pnpm --filter admin build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3001
RUN addgroup -S nodejs && adduser -S nextjs -G nodejs
COPY --from=builder --chown=nextjs:nodejs /app/admin/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/admin/.next/static ./admin/.next/static
COPY --from=builder --chown=nextjs:nodejs /app/admin/public ./admin/public
USER nextjs
EXPOSE 3001
CMD ["node", "admin/server.js"]
