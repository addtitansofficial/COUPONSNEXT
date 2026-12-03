# --------------------------------------------------
# Base image
# --------------------------------------------------
FROM node:24-bookworm-slim AS base

# --------------------------------------------------
# Stage 1: Install dependencies
# --------------------------------------------------
FROM base AS deps

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci

# --------------------------------------------------
# Stage 2: Build application
# --------------------------------------------------
FROM base AS builder

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED=1
ENV NEXT_PUBLIC_SITE_URL=https://couponsnext.com

RUN npm run build

# --------------------------------------------------
# Stage 3: Production runner
# --------------------------------------------------
FROM base AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

# MongoDB Database Tools paths
ENV MONGODUMP_PATH=/usr/bin/mongodump
ENV MONGORESTORE_PATH=/usr/bin/mongorestore

# Install MongoDB Database Tools
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl \
    && curl -fSL \
       https://fastdl.mongodb.org/tools/db/mongodb-database-tools-debian12-x86_64-100.20.1.deb \
       -o /tmp/mongodb-database-tools.deb \
    && apt-get install -y --no-install-recommends /tmp/mongodb-database-tools.deb \
    && rm -f /tmp/mongodb-database-tools.deb \
    && rm -rf /var/lib/apt/lists/* \
    && mongodump --version \
    && mongorestore --version

# Create non-root application user
RUN groupadd --system --gid 1001 nodejs \
    && useradd --system --uid 1001 --gid nodejs nextjs

# Create persistent storage mount points
RUN mkdir -p /app-data/uploads /app-data/backups \
    && chown -R nextjs:nodejs /app-data

# Copy standalone application
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Run as non-root user
USER nextjs

EXPOSE 3000

CMD ["node", "server.js"]
