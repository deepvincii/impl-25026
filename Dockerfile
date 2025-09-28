# Multi-stage build for Render deployment
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml* ./
RUN corepack enable pnpm && pnpm i --frozen-lockfile

# Build frontend
FROM base AS frontend-builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Build Next.js frontend
WORKDIR /app/demo-emr-vendor
RUN corepack enable pnpm && pnpm install --frozen-lockfile
RUN pnpm build

# Production image
FROM base AS runner
WORKDIR /app

# Create non-root user
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy backend files
COPY --from=deps /app/package.json ./
COPY --from=deps /app/pnpm-lock.yaml ./
COPY --from=deps /app/node_modules ./node_modules
COPY api.js ./
COPY config ./config
COPY controllers ./controllers
COPY middleware ./middleware
COPY models ./models
COPY services ./services
COPY utils ./utils
COPY database.js ./
COPY data ./data
COPY scripts ./scripts

# Copy built frontend
COPY --from=frontend-builder /app/demo-emr-vendor/.next/standalone ./
COPY --from=frontend-builder /app/demo-emr-vendor/.next/static ./demo-emr-vendor/.next/static
COPY --from=frontend-builder /app/demo-emr-vendor/public ./demo-emr-vendor/public

# Create logs directory
RUN mkdir -p logs

# Set permissions
RUN chown -R nextjs:nodejs /app
USER nextjs

# Expose ports
EXPOSE 3000 3001

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3001/status || exit 1

# Start both services
CMD ["sh", "-c", "node api.js & node demo-emr-vendor/server.js"]
