FROM node:18-alpine AS builder
WORKDIR /app
COPY ai-assistant-service/package*.json ./
COPY ai-assistant-service/tsconfig.json ./
RUN npm ci
COPY ai-assistant-service/src ./src
COPY shared ./shared
RUN npm run build

FROM node:18-alpine
WORKDIR /app
RUN apk add --no-cache curl
COPY ai-assistant-service/package*.json ./
RUN npm ci --only=production
COPY --from=builder /app/dist ./dist
EXPOSE 3006
CMD ["node", "dist/index.js"]
