FROM node:18-alpine AS builder
WORKDIR /app
RUN apk add --no-cache openssl
COPY user-service/package*.json ./
COPY user-service/tsconfig.json ./
RUN npm ci
COPY user-service/src ./src
COPY shared ./shared
RUN npm run build

FROM node:18-alpine
WORKDIR /app
RUN apk add --no-cache curl openssl
COPY user-service/package*.json ./
RUN npm ci --only=production
COPY --from=builder /app/dist ./dist
EXPOSE 3001
CMD ["node", "dist/index.js"]
