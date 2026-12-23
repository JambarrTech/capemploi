# syntax=docker/dockerfile:1

FROM node:22-bookworm-slim AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# Prisma requiert OpenSSL ; les certificats sont nécessaires aux connexions TLS
# vers une base PostgreSQL externe en production.
RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates openssl \
  && rm -rf /var/lib/apt/lists/*

FROM base AS dependencies
COPY package.json package-lock.json ./
RUN npm ci

FROM dependencies AS build
COPY . ./
RUN DATABASE_URL=postgresql://placeholder:placeholder@localhost:5432/placeholder \
  npx prisma generate && npm run build

# Cible dédiée aux migrations : elle ne fait pas partie de l'image applicative.
FROM dependencies AS migration
COPY prisma ./prisma
COPY prisma.config.ts ./
RUN DATABASE_URL=postgresql://placeholder:placeholder@localhost:5432/placeholder \
  npx prisma generate
CMD ["npx", "prisma", "migrate", "deploy"]

FROM base AS runner
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN groupadd --system --gid 1001 nodejs \
  && useradd --system --uid 1001 --gid nodejs nextjs

COPY --from=build --chown=nextjs:nodejs /app/public ./public
COPY --from=build --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=build --chown=nextjs:nodejs /app/.next/static ./.next/static
# Le client Prisma est généré hors de node_modules et doit donc être explicite
# dans l'image standalone.
COPY --from=build --chown=nextjs:nodejs /app/src/generated/prisma ./src/generated/prisma

USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
