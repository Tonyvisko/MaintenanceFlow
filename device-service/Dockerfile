FROM node:18-alpine AS builder
WORKDIR /app
COPY device-service/package*.json ./
COPY device-service/tsconfig.json ./
RUN npm ci
COPY device-service/src ./src
COPY shared ./shared
RUN npm run build

FROM node:18-alpine
WORKDIR /app
RUN apk add --no-cache curl
COPY device-service/package*.json ./
RUN npm ci --only=production
COPY --from=builder /app/dist ./dist
EXPOSE 3002
CMD ["node", "dist/index.js"]
