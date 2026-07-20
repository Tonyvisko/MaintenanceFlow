FROM node:18-alpine AS builder
WORKDIR /app
COPY maintenance-service/package*.json ./
COPY maintenance-service/tsconfig.json ./
RUN npm ci
COPY maintenance-service/src ./src
COPY shared ./shared
RUN npm run build

FROM node:18-alpine
WORKDIR /app
RUN apk add --no-cache curl
COPY maintenance-service/package*.json ./
RUN npm ci --only=production
COPY --from=builder /app/dist ./dist
EXPOSE 3003
CMD ["node", "dist/index.js"]
