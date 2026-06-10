# ==========================================
# PROXPLUS API — Dockerfile (Multi-stage)
# ==========================================

# --- Base ---
FROM node:22-alpine AS base
WORKDIR /app
RUN apk add --no-cache dumb-init

# --- Dependencies ---
FROM base AS dependencies
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

# --- Builder ---
FROM base AS builder
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --production

# --- Runner ---
FROM base AS runner
ENV NODE_ENV=production
ENV PORT=3000

# Security: run as non-root
RUN addgroup -g 1000 -S nodejs && adduser -S nodejs -u 1000

# Copy dependencies
COPY --from=dependencies --chown=nodejs:nodejs /app/node_modules ./node_modules

# Copy built application
COPY --from=builder --chown=nodejs:nodejs /app/dist ./dist
COPY --from=builder --chown=nodejs:nodejs /app/package*.json ./
COPY --from=builder --chown=nodejs:nodejs /app/prisma ./prisma

# Prisma client
RUN npx prisma generate

USER nodejs

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD wget -qO- http://localhost:3000/health || exit 1

CMD ["dumb-init", "node", "dist/main"]
