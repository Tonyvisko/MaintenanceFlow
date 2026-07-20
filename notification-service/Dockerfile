FROM node:18-alpine AS builder
WORKDIR /app
COPY notification-service/package*.json ./
COPY notification-service/tsconfig.json ./
RUN npm ci
COPY notification-service/src ./src
COPY shared ./shared
RUN npm run build

FROM node:18-alpine
WORKDIR /app
RUN apk add --no-cache curl
COPY notification-service/package*.json ./
RUN npm ci --only=production
COPY --from=builder /app/dist ./dist
EXPOSE 3005
CMD ["node", "dist/index.js"]
