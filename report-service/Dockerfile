FROM node:18-alpine AS builder
WORKDIR /app
COPY report-service/package*.json ./
COPY report-service/tsconfig.json ./
COPY report-service/src ./src
COPY shared ./shared
COPY prisma ./prisma
RUN apk add --no-cache python3 make g++ openssl
RUN npm install
RUN npx prisma generate --schema=/app/prisma/schema.prisma
RUN npm run build

FROM node:18-alpine
WORKDIR /app
RUN apk add --no-cache curl
COPY report-service/package*.json ./
COPY report-service/tsconfig.json ./
COPY shared ./shared
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
EXPOSE 3007
CMD ["node", "dist/index.js"]
