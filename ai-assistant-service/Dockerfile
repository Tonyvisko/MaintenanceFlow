FROM node:18-bullseye-slim AS builder
WORKDIR /app
COPY package*.json ./
COPY ai-assistant-service/package*.json ./ai-assistant-service/
COPY ai-assistant-service/tsconfig.json ./ai-assistant-service/
RUN npm install --workspace ai-assistant-service --include-workspace-root
COPY ai-assistant-service/src ./ai-assistant-service/src
COPY prisma ./prisma
COPY shared ./shared
RUN cd /app/ai-assistant-service && npm run build && npx prisma generate --schema=/app/prisma/schema.prisma

WORKDIR /app
FROM node:18-bullseye-slim
WORKDIR /app
# Install runtime dependencies required by Prisma (libssl1.1)
RUN apt-get update \
	&& apt-get install -y --no-install-recommends curl libssl1.1 ca-certificates \
	&& rm -rf /var/lib/apt/lists/*
COPY package*.json ./
COPY ai-assistant-service/package*.json ./ai-assistant-service/
RUN npm install --workspace ai-assistant-service --include-workspace-root --omit=dev
# Ensure Prisma client is generated at runtime (installed node_modules present)
COPY --from=builder /app/prisma ./prisma
# Ensure generated Prisma client exists in runtime image
RUN npx prisma generate --schema=/app/prisma/schema.prisma
COPY --from=builder /app/ai-assistant-service/dist ./ai-assistant-service/dist
COPY --from=builder /app/shared ./shared
EXPOSE 3006
CMD ["node", "/app/ai-assistant-service/dist/index.js"]
