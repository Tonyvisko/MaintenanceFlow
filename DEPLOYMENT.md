# Deployment & Setup Guide

## Quick Start

### Prerequisites

- Docker & Docker Compose installed
- Node.js 18+ (for local development)
- PostgreSQL 15+ or use Docker
- Git

### Option 1: Docker (Recommended)

#### Step 1: Prepare Environment Variables

```bash
# Copy .env.example to .env
cp .env.example .env

# Edit .env with your configurations
nano .env
```

**Required environment variables:**
```
GATEWAY_PORT=3000
USER_SERVICE_PORT=3001
DEVICE_SERVICE_PORT=3002
MAINTENANCE_SERVICE_PORT=3003
INVENTORY_SERVICE_PORT=3004
NOTIFICATION_SERVICE_PORT=3005
AI_SERVICE_PORT=3006
REPORT_SERVICE_PORT=3007

DATABASE_URL=postgresql://maintenanceflow:maintenanceflow123@postgres:5432/maintenance_flow_db
NEON_DATABASE_URL=postgresql://...  # Optional: for Neon serverless

JWT_SECRET=your_super_secret_key_min_32_chars
JWT_EXPIRY=7d

GEMINI_API_KEY=your_google_gemini_api_key

RABBITMQ_URL=amqp://guest:guest@rabbitmq:5672
RABBITMQ_USER=guest
RABBITMQ_PASSWORD=guest

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password

LOG_LEVEL=info
NODE_ENV=development
```

#### Step 2: Start All Services

```bash
# Install dependencies for all services
npm run install:all

# Start all services with Docker Compose
npm run dev

# Or manually:
docker-compose up -d
```

#### Step 3: Verify Services

```bash
# Check service status
npm run status

# View logs
npm run dev:logs

# Check individual service
docker-compose logs api-gateway
docker-compose logs user-service
```

#### Step 4: Test the System

```bash
# Check API Gateway health
curl http://localhost:3000/health

# Check all services status
curl http://localhost:3000/status

# Login with default admin user
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@maintenanceflow.com",
    "password": "admin123"
  }'
```

### Option 2: Local Development

#### Step 1: Install Dependencies

```bash
npm run install:all
```

#### Step 2: Set Up Database

```bash
# Option A: PostgreSQL locally
sudo service postgresql start

# Create database
createdb maintenance_flow_db

# Option B: Docker PostgreSQL
docker run -d \
  --name postgres-dev \
  -e POSTGRES_USER=maintenanceflow \
  -e POSTGRES_PASSWORD=maintenanceflow123 \
  -e POSTGRES_DB=maintenance_flow_db \
  -p 5432:5432 \
  postgres:15-alpine
```

#### Step 3: Start Services Individually

```bash
# Terminal 1: Start API Gateway
cd api-gateway
npm run dev

# Terminal 2: Start User Service
cd services/user-service
npm run dev

# Terminal 3: Start Device Service
cd services/device-service
npm run dev

# ... repeat for other services
```

---

## Service Overview

| Service | Port | Purpose |
|---------|------|---------|
| API Gateway | 3000 | Request routing, JWT auth verification |
| User Service | 3001 | User management, authentication |
| Device Service | 3002 | Device inventory management |
| Maintenance Service | 3003 | Maintenance request management |
| Inventory Service | 3004 | Spare parts inventory |
| Notification Service | 3005 | Email/SMS notifications |
| AI Service | 3006 | AI consultations with Gemini |
| Report Service | 3007 | Analytics & reporting |

---

## Database Setup

### Automatic Migration (Future)

```bash
# Run Prisma migrations
npm run migrate

# Seed initial data
npm run seed
```

### Manual Schema Creation

Use the Prisma schema files in each service's `prisma/schema.prisma`.

---

## API Authentication

### 1. Login to Get JWT Token

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@maintenanceflow.com",
    "password": "admin123"
  }'
```

**Response:**
```json
{
  "success": true,
  "status": 200,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "admin_001",
      "email": "admin@maintenanceflow.com",
      "username": "admin",
      "fullName": "System Administrator",
      "role": "ADMIN"
    }
  }
}
```

### 2. Use Token in Protected Requests

```bash
# All authenticated requests require this header:
Authorization: Bearer <your_jwt_token>

# Example: Get devices
curl -X GET http://localhost:3000/api/devices \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

## Common Tasks

### View Logs

```bash
# All services
npm run dev:logs

# Specific service
npm run dev:logs:gateway
npm run dev:logs:user
npm run dev:logs:device
```

### Rebuild Services

```bash
# Rebuild with code changes
npm run build

# Rebuild from scratch (no cache)
npm run build:no-cache

# Full restart
npm run rebuild
```

### Stop Services

```bash
npm run dev:stop

# Or manually
docker-compose down

# Remove volumes too (careful: deletes data)
docker-compose down -v
```

### Check Service Health

```bash
# Health endpoint for each service
curl http://localhost:3000/health
curl http://localhost:3001/health
curl http://localhost:3002/health
...

# Or check all at once
curl http://localhost:3000/status
```

---

## Troubleshooting

### Port Already in Use

```bash
# Find process using port 3000
lsof -i :3000

# Kill the process
kill -9 <PID>

# Or change port in .env
```

### Database Connection Error

```bash
# Check PostgreSQL is running
docker-compose ps postgres

# Check connection string in .env
DATABASE_URL=postgresql://user:password@host:port/db_name

# Test connection
psql postgresql://maintenanceflow:maintenanceflow123@localhost:5432/maintenance_flow_db
```

### Services Not Communicating

```bash
# Verify all containers are on same network
docker network ls
docker network inspect maintenance-flow-network

# Check service URLs in gateway
curl http://localhost:3000/status
```

### Out of Memory

```bash
# Limit Docker resources in docker-compose.yml
services:
  api-gateway:
    deploy:
      resources:
        limits:
          memory: 512M
```

---

## Production Deployment

### Pre-Deployment Checklist

- [ ] Update JWT_SECRET with strong value
- [ ] Configure HTTPS/TLS certificates
- [ ] Set up proper database backups
- [ ] Configure RabbitMQ with authentication
- [ ] Set LOG_LEVEL to 'warn'
- [ ] Disable default admin credentials
- [ ] Configure rate limiting
- [ ] Set up monitoring & alerting
- [ ] Configure logging aggregation
- [ ] Test disaster recovery

### Kubernetes Deployment (Future)

```bash
# Generate Kubernetes manifests from docker-compose
kompose convert -f docker-compose.yml

# Deploy to cluster
kubectl apply -f manifest.yml
```

### Cloud Deployment Options

1. **AWS ECS** - Use docker-compose file
2. **Azure Container Instances** - Use docker-compose
3. **Google Cloud Run** - Container registry
4. **DigitalOcean App Platform** - Pre-built integrations
5. **Heroku** - Using Procfile

---

## Monitoring & Maintenance

### View Database

```bash
# Connect to PostgreSQL
psql postgresql://maintenanceflow:maintenanceflow123@localhost:5432/maintenance_flow_db

# List tables
\dt

# View user logs
SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 10;
```

### RabbitMQ Management

Access at `http://localhost:15672` with credentials from .env

### Regular Maintenance

```bash
# Daily
docker-compose logs --tail 100

# Weekly  
docker-compose down && npm run rebuild

# Monthly
docker system prune -a
```

---

## Support & Documentation

- [API Gateway Documentation](./api-gateway/README.md)
- [User Service Documentation](./services/user-service/README.md)
- [Device Service Documentation](./services/device-service/README.md)
- [System Architecture](./README.md)
- [Development Plan](./DEVELOPMENT_PLAN.md)

---

**Last Updated**: 2024-07-18  
**Version**: 1.0.0
