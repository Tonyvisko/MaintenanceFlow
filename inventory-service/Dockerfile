FROM node:18-alpine AS builder
WORKDIR /app
COPY inventory-service/package*.json ./
COPY inventory-service/tsconfig.json ./
RUN npm ci
COPY inventory-service/src ./src
COPY shared ./shared
RUN npm run build

FROM node:18-alpine
WORKDIR /app
RUN apk add --no-cache curl
COPY inventory-service/package*.json ./
RUN npm ci --only=production
COPY --from=builder /app/dist ./dist
EXPOSE 3004
CMD ["node", "dist/index.js"]
