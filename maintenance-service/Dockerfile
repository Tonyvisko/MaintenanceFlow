FROM node:18-bookworm AS builder
WORKDIR /app
COPY package.json package-lock.json* ./
COPY maintenance-service/package*.json ./maintenance-service/
COPY maintenance-service/tsconfig.json ./maintenance-service/
COPY maintenance-service/src ./maintenance-service/src
COPY shared ./shared
COPY prisma ./prisma
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ openssl ca-certificates && rm -rf /var/lib/apt/lists/*
RUN npm install
RUN npx prisma generate --schema=/app/prisma/schema.prisma
RUN npm run build --workspace maintenance-service

FROM node:18-bookworm
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends curl openssl ca-certificates && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json* ./
COPY maintenance-service/package*.json ./maintenance-service/
COPY maintenance-service/tsconfig.json ./maintenance-service/
COPY maintenance-service/src ./maintenance-service/src
COPY shared ./shared
COPY prisma ./prisma
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/maintenance-service/dist ./maintenance-service/dist
COPY --from=builder /app/shared ./shared
EXPOSE 3003
CMD ["node", "./maintenance-service/dist/maintenance-service/src/index.js"]
