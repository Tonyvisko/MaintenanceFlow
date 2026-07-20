# Quick Reference Card - MaintenanceFlow

## 🚀 Quick Start

```bash
# Start all services
npm run dev

# Check status
npm run status

# View logs
npm run dev:logs

# Stop all
npm run dev:stop
```

---

## 📍 Service Endpoints

| Service | Port | Health | Base URL |
|---------|------|--------|----------|
| API Gateway | 3000 | `/health` | `http://localhost:3000` |
| User Service | 3001 | `/health` | `http://localhost:3001` |
| Device Service | 3002 | `/health` | `http://localhost:3002` |
| Maintenance Service | 3003 | `/health` | `http://localhost:3003` |
| Inventory Service | 3004 | `/health` | `http://localhost:3004` |
| Notification Service | 3005 | `/health` | `http://localhost:3005` |
| AI Assistant Service | 3006 | `/health` | `http://localhost:3006` |
| Report Service | 3007 | `/health` | `http://localhost:3007` |

---

## 🔐 Default Login Credentials

```
Email: admin@maintenanceflow.com
Password: admin123
Role: ADMIN
```

---

## 🔑 JWT Token Flow

```bash
# 1. Login to get token
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@maintenanceflow.com","password":"admin123"}'

# Response: { "data": { "token": "eyJhbGc..." } }

# 2. Use token in all authenticated requests
curl -X GET http://localhost:3000/api/devices \
  -H "Authorization: Bearer <token>"
```

---

## 📊 User Roles & Permissions

```
ADMIN
├── User Management (Create/Read/Update/Delete)
├── System Configuration
├── All Reports
└── Full System Access

MANAGER
├── Device Management
├── Maintenance Approval
├── Inventory Management
├── Department Reports
└── Staff Management

MAINTENANCE_STAFF
├── View Devices
├── Update Maintenance Status
├── Request Inventory Items
├── AI Consultation Access
└── Create Maintenance Requests

USER
├── Create Maintenance Requests
├── View Own Devices
├── View Notifications
└── Basic Operations
```

---

## 🔄 API Workflow Examples

### Create & Approve Maintenance Request

```bash
TOKEN="jwt_token_here"

# 1. Create request
curl -X POST http://localhost:3000/api/maintenance \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"deviceId":"dev_123","requestType":"REPAIR","description":"Not working","priority":"HIGH"}'

# Response: { "data": { "id": "maint_456", "status": "PENDING" } }

# 2. Manager approves it
curl -X POST http://localhost:3000/api/maintenance/maint_456/approve \
  -H "Authorization: Bearer $MANAGER_TOKEN"

# Status changes: PENDING → APPROVED

# 3. Staff updates status
curl -X PUT http://localhost:3000/api/maintenance/maint_456 \
  -H "Authorization: Bearer $STAFF_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"IN_PROGRESS","notes":"Started repair"}'

# 4. Mark complete
curl -X PUT http://localhost:3000/api/maintenance/maint_456 \
  -H "Authorization: Bearer $STAFF_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"COMPLETED","completionDate":"2024-07-18"}'
```

---

## 📁 Project Structure

```
MaintenanceFlow/
├── api-gateway/          API Gateway (Port 3000)
├── services/
│   ├── user-service/     User Management (Port 3001)
│   ├── device-service/   Device Inventory (Port 3002)
│   ├── maintenance-service/  Maintenance (Port 3003)
│   ├── inventory-service/    Inventory (Port 3004)
│   ├── notification-service/ Notifications (Port 3005)
│   ├── ai-assistant-service/ AI (Port 3006)
│   └── report-service/       Reports (Port 3007)
├── shared/
│   ├── types/            TypeScript Interfaces
│   └── constants/        System Constants
├── docker-compose.yml    Container Orchestration
├── .env.example          Configuration Template
├── README.md             Architecture Overview
├── DEPLOYMENT.md         Setup & Deployment
├── API_REFERENCE.md      Complete API Docs
├── DAY_18_COMPLETION.md  Project Status
└── test-system.sh        Test Script
```

---

## 🐳 Docker Commands

```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f

# Rebuild
docker-compose build --no-cache

# Check running containers
docker-compose ps

# Execute command in container
docker-compose exec user-service bash
```

---

## 🔧 npm Commands

```bash
# Install all dependencies
npm run install:all

# Start development (Docker)
npm run dev

# Stop services
npm run dev:stop

# View logs
npm run dev:logs

# Check status
npm run status

# Rebuild services
npm run rebuild

# Install specific service
npm run install:user
npm run install:device
# etc...
```

---

## 🧪 Testing Endpoints

```bash
# Test gateway
curl http://localhost:3000/health

# Check all services
curl http://localhost:3000/status

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@maintenanceflow.com","password":"admin123"}'

# Run test script
bash test-system.sh
```

---

## 📝 Environment Variables

**Critical:**
- `JWT_SECRET` - JWT signing key (min 32 chars)
- `DATABASE_URL` - PostgreSQL connection string
- `GEMINI_API_KEY` - Google Gemini API key (for AI features)

**Optional:**
- `LOG_LEVEL` - Logging level (debug/info/warn/error)
- `NODE_ENV` - Environment (development/production)
- `RABBITMQ_URL` - RabbitMQ connection

---

## 🔍 Debugging

```bash
# Check if port is in use
lsof -i :3000
lsof -i :3001

# Kill process
kill -9 <PID>

# View Docker logs
docker logs -f container_name

# Connect to database
psql postgresql://user:pass@localhost:5432/maintenance_flow_db

# Rebuild from scratch
docker-compose down -v && docker-compose up -d
```

---

## ✅ Common Issues & Solutions

### Port Already in Use
```bash
# Change port in .env or kill the process
lsof -i :3000 | awk 'NR!=1 {print $2}' | xargs kill -9
```

### Database Connection Error
```bash
# Check PostgreSQL is running
docker-compose ps postgres

# Verify connection string
echo $DATABASE_URL
```

### Services Can't Communicate
```bash
# Check network
docker network inspect maintenance-flow-network

# Restart all
docker-compose restart
```

### Out of Memory
```bash
# Limit container memory
# Edit docker-compose.yml and add:
# deploy:
#   resources:
#     limits:
#       memory: 512M
```

---

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| README.md | System architecture & overview |
| DEPLOYMENT.md | Installation & deployment guide |
| API_REFERENCE.md | Complete API documentation |
| DAY_18_COMPLETION.md | Project status & completion report |
| api-gateway/README.md | Gateway documentation |
| services/*/README.md | Service-specific docs |

---

## 🎯 Next Steps

### Day 19-20: CRUD Implementation
- Device full CRUD with validation
- Maintenance workflow
- Inventory stock management
- Pagination & filtering

### Day 21-22: Inter-service Communication
- RabbitMQ message queue
- Event-driven notifications
- Real-time updates

### Day 23: Testing
- Unit tests
- Integration tests
- E2E tests

### Day 24: Deployment
- Docker optimization
- Production config
- Monitoring setup

### Day 25: Production Ready
- Performance tuning
- Security hardening
- Final testing

---

## 💡 Tips

1. **Always use JWT token** in Authorization header for protected routes
2. **Check role permissions** before API calls (ADMIN/MANAGER/STAFF/USER)
3. **Enable CORS** for frontend integration
4. **Set strong JWT_SECRET** in production
5. **Use environment variables** for sensitive data
6. **Keep services stateless** for scaling
7. **Test endpoints** with curl or Postman before integration
8. **Monitor logs** for debugging issues
9. **Run test-system.sh** to verify everything works
10. **Backup database** regularly

---

## 📞 Support

For issues or questions:
1. Check DEPLOYMENT.md for setup issues
2. Review API_REFERENCE.md for API questions
3. Check service README.md for service-specific info
4. Review application logs: `npm run dev:logs`
5. Test with test-system.sh

---

## 📋 Checklist for Day 19

- [ ] Review this quick reference
- [ ] Verify all services running: `npm run status`
- [ ] Test login endpoint
- [ ] Test CRUD endpoints
- [ ] Understand JWT flow
- [ ] Read API_REFERENCE.md
- [ ] Plan CRUD implementation for Day 19

---

**Quick Reference v1.0.0**  
**Last Updated**: 2024-07-18  
**For**: MaintenanceFlow Team  

Keep this handy! 📌
