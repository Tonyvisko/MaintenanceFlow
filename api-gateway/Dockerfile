# Multi-stage build for API Gateway

# Stage 1: Builder
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY api-gateway/package*.json ./api-gateway/
COPY api-gateway/tsconfig.json ./api-gateway/

# Install dependencies for the gateway package from the monorepo root
RUN npm install --workspace api-gateway --include-workspace-root

# Copy source code
COPY api-gateway/src ./api-gateway/src
COPY shared ./shared
COPY shared ./api-gateway/shared

# Build TypeScript from the gateway package directory
RUN cd /app/api-gateway && npm run build

# Stage 2: Runtime
FROM node:18-alpine

WORKDIR /app

# Install curl for health checks
RUN apk add --no-cache curl

# Copy package files
COPY package*.json ./
COPY api-gateway/package*.json ./api-gateway/

# Install only production dependencies from the monorepo root
RUN npm install --workspace api-gateway --include-workspace-root --omit=dev

# Copy built application from builder
COPY --from=builder /app/api-gateway/dist ./api-gateway/dist
COPY --from=builder /app/shared ./shared
COPY --from=builder /app/api-gateway/shared ./api-gateway/shared

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
  CMD curl -f http://localhost:3000/health || exit 1

# Expose port
EXPOSE 3000

# Start application
CMD ["node", "/app/api-gateway/dist/api-gateway/src/index.js"]
