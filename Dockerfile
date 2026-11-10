# syntax=docker/dockerfile:1

# --- Base de construction : outils pour compiler better-sqlite3 si aucun binaire précompilé n'est disponible
FROM node:24-bookworm-slim AS base
RUN apt-get update \
 && apt-get install -y --no-install-recommends python3 make g++ \
 && rm -rf /var/lib/apt/lists/*
WORKDIR /app

# --- Construction : toutes les dépendances + build SvelteKit
FROM base AS build
COPY package.json package-lock.json .npmrc ./
RUN npm ci
COPY . .
RUN npm run build

# --- Dépendances de production seulement (better-sqlite3 est compilé/téléchargé ici, pour ce système)
FROM base AS deps
COPY package.json package-lock.json .npmrc ./
RUN npm ci --omit=dev

# --- Image finale : légère, sans outils de build, non-root
FROM node:24-bookworm-slim
ENV NODE_ENV=production \
    PORT=3000 \
    DATABASE_URL=/data/who-won.db
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/build ./build
COPY package.json ./
# Migrations de la base + équipes FC 26 + scripts d'administration (import des équipes, sauvegarde)
COPY drizzle ./drizzle
COPY data/team_ratings.csv ./data/team_ratings.csv
COPY src/lib/server/db ./src/lib/server/db
COPY src/lib/sofifa/teams-csv.ts ./src/lib/sofifa/teams-csv.ts
COPY scripts/import-teams.ts scripts/backup-db.ts ./scripts/
RUN mkdir /data && chown node:node /data
USER node
VOLUME /data
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s \
  CMD node -e "fetch('http://127.0.0.1:3000/access').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
CMD ["node", "build"]
