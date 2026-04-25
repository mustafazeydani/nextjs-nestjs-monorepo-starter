ARG NODE_VERSION=20.20.1

FROM node:${NODE_VERSION}-alpine

RUN apk add --no-cache curl bash

RUN curl -fsSL https://github.com/pnpm/pnpm/releases/download/v10.0.0/pnpm-linuxstatic-x64 \
  -o /bin/pnpm && chmod +x /bin/pnpm

ENV PNPM_HOME=/pnpm
ENV PATH="$PNPM_HOME:/bin:$PATH"
ENV WATCHPACK_POLLING=true
ENV CHOKIDAR_USEPOLLING=true

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json tsconfig.json ./
COPY apps/backend/package.json apps/backend/package.json
COPY apps/web/package.json apps/web/package.json
COPY apps/worker/package.json apps/worker/package.json
COPY packages/constants/package.json packages/constants/package.json
COPY packages/jest-config/package.json packages/jest-config/package.json
COPY packages/mail-templates/package.json packages/mail-templates/package.json
COPY packages/prisma/package.json packages/prisma/package.json
COPY packages/queue-config/package.json packages/queue-config/package.json
COPY packages/schemas/package.json packages/schemas/package.json
COPY packages/typescript-config/package.json packages/typescript-config/package.json
COPY packages/ui/package.json packages/ui/package.json

RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile

COPY . .

RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    bash -lc 'set -a; source <(tr -d "\r" < apps/backend/docker/development/.env); set +a; pnpm turbo run build --filter=backend...'

EXPOSE 3000

CMD ["pnpm", "turbo", "run", "dev", "--filter=backend...", "--ui=stream"]
