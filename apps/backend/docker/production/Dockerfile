ARG NODE_VERSION=20.20.1

FROM node:${NODE_VERSION}-alpine AS build-base

RUN apk add --no-cache curl bash

RUN curl -fsSL https://github.com/pnpm/pnpm/releases/download/v10.0.0/pnpm-linuxstatic-x64 \
  -o /bin/pnpm && chmod +x /bin/pnpm

ENV PNPM_HOME=/pnpm
ENV PATH="$PNPM_HOME:/bin:$PATH"

WORKDIR /app


FROM build-base AS prune

RUN pnpm add -g turbo
COPY . .
RUN turbo prune backend --docker


FROM build-base AS deps

COPY --from=prune /app/out/json/ .
COPY --from=prune /app/out/pnpm-lock.yaml ./pnpm-lock.yaml
COPY --from=prune /app/out/pnpm-workspace.yaml ./pnpm-workspace.yaml

RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm fetch


FROM build-base AS builder

ARG DATABASE_URL=postgresql://postgres:postgres@db.example.com:5432/reciepts-system
ARG APP_ENCRYPTION_KEY=replace-with-at-least-16-characters

ENV NODE_ENV=production
ENV DATABASE_URL=$DATABASE_URL
ENV APP_ENCRYPTION_KEY=$APP_ENCRYPTION_KEY

COPY --from=deps /app/ .
COPY --from=prune /app/out/full/ .

RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --offline --frozen-lockfile

RUN pnpm turbo run build --filter=backend...


FROM node:${NODE_VERSION}-alpine AS runner-base

WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000

RUN addgroup -S nodejs && adduser -S -u 1001 -G nodejs backend


FROM runner-base AS runtime-prep

COPY --from=prune /app/out/json/ .
COPY --from=prune /app/out/pnpm-lock.yaml ./pnpm-lock.yaml
COPY --from=prune /app/out/pnpm-workspace.yaml ./pnpm-workspace.yaml

RUN --mount=type=bind,from=build-base,source=/bin/pnpm,target=/usr/local/bin/pnpm \
    --mount=type=cache,id=pnpm,target=/pnpm/store \
    PNPM_HOME=/pnpm PATH="/pnpm:/usr/local/bin:$PATH" \
    pnpm install --prod --frozen-lockfile --prefer-offline \
    && rm -rf \
    /app/node_modules/.pnpm/next@* \
    /app/node_modules/.pnpm/@next+* \
    /app/node_modules/.pnpm/prisma@* \
    /app/node_modules/.pnpm/@prisma+studio-core@* \
    /app/node_modules/.pnpm/@prisma+query-plan-executor@* \
    /app/node_modules/.pnpm/@prisma+fetch-engine@* \
    /app/node_modules/.pnpm/@prisma+get-platform@7.2.0 \
    /app/node_modules/.pnpm/@prisma+get-platform@7.3.0 \
    /app/node_modules/.pnpm/@prisma+dev@* \
    /app/node_modules/.pnpm/@electric-sql+pglite@* \
    /app/node_modules/.pnpm/@electric-sql+pglite-socket@* \
    /app/node_modules/.pnpm/@electric-sql+pglite-tools@* \
    /app/node_modules/.pnpm/effect@* \
    /app/node_modules/.pnpm/typescript@* \
    /app/node_modules/.pnpm/mysql2@* \
    /app/node_modules/.pnpm/postgres@* \
    /app/node_modules/.pnpm/node-fetch-native@* \
    /app/node_modules/.pnpm/@img+sharp-libvips-linux-x64@* \
    /app/node_modules/.pnpm/@img+sharp-linux-x64@* \
    /app/node_modules/.pnpm/node_modules/next \
    /app/node_modules/.pnpm/node_modules/@next \
    /app/node_modules/.pnpm/node_modules/prisma \
    /app/node_modules/.pnpm/node_modules/@prisma/studio-core \
    /app/node_modules/.pnpm/node_modules/@electric-sql \
    /app/node_modules/.pnpm/node_modules/effect \
    /app/node_modules/.pnpm/node_modules/typescript \
    /app/node_modules/.pnpm/node_modules/mysql2 \
    /app/node_modules/.pnpm/node_modules/postgres \
    /app/node_modules/.pnpm/node_modules/node-fetch-native

COPY --from=builder --chown=backend:nodejs /app/apps/backend/dist ./apps/backend/dist
COPY --from=builder --chown=backend:nodejs /app/packages/constants/dist ./packages/constants/dist
COPY --from=builder --chown=backend:nodejs /app/packages/queue-config/dist ./packages/queue-config/dist
COPY --from=builder --chown=backend:nodejs /app/packages/schemas/dist ./packages/schemas/dist
COPY --from=builder --chown=backend:nodejs /app/packages/prisma/dist/index.js ./packages/prisma/dist/index.js
COPY --from=builder --chown=backend:nodejs /app/packages/prisma/dist/types.js ./packages/prisma/dist/types.js
COPY apps/backend/docker/production/.env ./apps/backend/.env.production


FROM runner-base AS runner

COPY --from=runtime-prep --chown=backend:nodejs /app /app

USER backend
EXPOSE 3000

CMD ["node", "apps/backend/dist/main.js"]
