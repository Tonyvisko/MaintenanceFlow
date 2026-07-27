FROM node:18-bookworm AS builder
WORKDIR /app
COPY package.json package-lock.json* ./
COPY notification-service/package*.json ./notification-service/
COPY notification-service/tsconfig.json ./notification-service/
COPY notification-service/src ./notification-service/src
COPY shared ./shared
COPY prisma ./prisma
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ openssl ca-certificates && rm -rf /var/lib/apt/lists/*
RUN npm install
RUN npx prisma generate --schema=/app/prisma/schema.prisma
RUN npm run build --workspace notification-service

FROM node:18-bookworm
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends curl openssl ca-certificates && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json* ./
COPY notification-service/package*.json ./notification-service/
COPY notification-service/tsconfig.json ./notification-service/
COPY notification-service/src ./notification-service/src
COPY shared ./shared
COPY prisma ./prisma
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/notification-service/dist ./notification-service/dist
COPY --from=builder /app/shared ./shared
EXPOSE 3005
CMD ["node", "./notification-service/dist/notification-service/src/index.js"]
