# Multi-stage build for API Gateway

# Stage 1: Builder
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY api-gateway/package*.json ./
COPY api-gateway/tsconfig.json ./

# Install dependencies for the gateway package
RUN npm ci

# Copy source code
COPY api-gateway/src ./src
COPY shared ./shared

# Build TypeScript from the gateway package directory
RUN npm run build

# Stage 2: Runtime
FROM node:18-alpine

WORKDIR /app

# Install curl for health checks
RUN apk add --no-cache curl

# Copy package files
COPY package*.json ./

# Install only production dependencies
RUN npm ci --only=production

# Copy built application from builder
COPY --from=builder /app/dist ./dist

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
  CMD curl -f http://localhost:3000/health || exit 1

# Expose port
EXPOSE 3000

# Start application
CMD ["node", "dist/api-gateway/src/index.js"]
