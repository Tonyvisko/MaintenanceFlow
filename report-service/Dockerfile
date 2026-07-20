FROM node:18-alpine AS builder
WORKDIR /app
COPY report-service/package*.json ./
COPY report-service/tsconfig.json ./
RUN npm ci
COPY report-service/src ./src
COPY shared ./shared
RUN npm run build

FROM node:18-alpine
WORKDIR /app
RUN apk add --no-cache curl
COPY report-service/package*.json ./
RUN npm ci --only=production
COPY --from=builder /app/dist ./dist
EXPOSE 3007
CMD ["node", "dist/index.js"]
