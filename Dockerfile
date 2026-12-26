# One image, two processes:
#   API    (default)  bun run index.ts
#   Worker (override) bun run validator.ts

FROM node:22-slim AS build
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*
RUN npm install -g pnpm@8.15.4
WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY apps/api/package.json apps/api/
COPY packages/db/package.json packages/db/
COPY packages/email/package.json packages/email/
COPY packages/shared/package.json packages/shared/
COPY packages/typescript-config/package.json packages/typescript-config/
RUN pnpm install --frozen-lockfile --prod

COPY apps/api apps/api
COPY packages packages
RUN cd packages/db && pnpm exec prisma generate --schema prisma/schema.prisma

FROM node:22-slim
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*
COPY --from=oven/bun:1-slim /usr/local/bin/bun /usr/local/bin/bun
COPY --from=build --chown=node:node /app /app
USER node
WORKDIR /app/apps/api
ENV NODE_ENV=production
EXPOSE 8080
CMD ["bun", "run", "index.ts"]
