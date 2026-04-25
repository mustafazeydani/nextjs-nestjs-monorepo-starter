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
RUN turbo prune web --docker


FROM build-base AS deps

COPY --from=prune /app/out/json/ .
COPY --from=prune /app/out/pnpm-lock.yaml ./pnpm-lock.yaml
COPY --from=prune /app/out/pnpm-workspace.yaml ./pnpm-workspace.yaml

RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm fetch


FROM build-base AS builder

ARG NEXT_PUBLIC_ENV=development
ARG NEXT_PUBLIC_API_URL=http://localhost:3000
ARG NEXT_PUBLIC_APP_URL=http://localhost:3001
ARG NEXT_PUBLIC_CDN_URL=https://cdn.reciepts-system.com

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV NEXT_PUBLIC_ENV=$NEXT_PUBLIC_ENV
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL
ENV NEXT_PUBLIC_CDN_URL=$NEXT_PUBLIC_CDN_URL

COPY --from=deps /app/ .
COPY --from=prune /app/out/full/ .

RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --offline --frozen-lockfile

RUN --mount=type=cache,target=/app/apps/web/.next/cache \
    pnpm turbo build --filter=web...


FROM node:${NODE_VERSION}-alpine AS runner-base

WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup -S nodejs && adduser -S -u 1001 -G nodejs nextjs


FROM runner-base AS runtime-prep

COPY --from=builder --chown=nextjs:nodejs /app/apps/web/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=builder --chown=nextjs:nodejs /app/apps/web/public ./apps/web/public

RUN rm -rf \
  /app/node_modules/.pnpm/typescript@* \
  /app/node_modules/.pnpm/node_modules/typescript \
  /app/node_modules/.pnpm/@img+sharp-linux-x64@* \
  /app/node_modules/.pnpm/@img+sharp-libvips-linux-x64@* \
  /app/node_modules/.pnpm/node_modules/@img/sharp-linux-x64 \
  /app/node_modules/.pnpm/node_modules/@img/sharp-libvips-linux-x64


FROM runner-base AS runner

COPY --from=runtime-prep --chown=nextjs:nodejs /app /app

USER nextjs
EXPOSE 3000

CMD ["node", "apps/web/server.js"]
