# API Gateway

Port: **3000**

## API Gateway Responsibilities

- ✅ Single entry point for all client requests
- ✅ JWT Authentication & Verification
- ✅ Role-Based Authorization
- ✅ Request routing to appropriate microservices
- ✅ Service discovery & health checks
- ✅ Request/Response transformation
- ✅ Rate limiting (future)
- ✅ Logging & monitoring (future)

## Architecture

```
┌─────────────────┐
│  Client Requests│
└────────┬────────┘
         │
    ┌────▼─────────────────────┐
    │   API Gateway (3000)      │
    │ - JWT Verification        │
    │ - Role Authorization      │
    │ - Service Routing         │
    └────┬─────────────────────┘
         │
    ┌────┴─────────────────────────────┐
    │      Service Registry             │
    │  - Services Configuration         │
    │  - Health Checks                  │
    └────┬─────────────────────────────┘
         │
    ┌────┴─────────────────────────────────────────────────┐
    │                 Microservices                         │
    │  User | Device | Maintenance | Inventory | AI | ... │
    └───────────────────────────────────────────────────────┘
```

## Authentication Flow

1. **Login**: `POST /api/auth/login`
   - User sends credentials
   - User Service authenticates
   - JWT token returned

2. **Protected Requests**: All authenticated routes
   - Client sends: `Authorization: Bearer <token>`
   - Gateway verifies token
   - Route request to service

3. **Token Refresh**: `POST /api/auth/refresh`
   - Refresh expired token

## Endpoints

### Public Endpoints (No Auth Required)

```
GET    /health                  - Gateway health check
GET    /status                  - All services status
POST   /api/auth/login          - User login
POST   /api/auth/register       - User registration
POST   /api/auth/refresh        - Refresh JWT token
```

### Protected Endpoints (Auth Required)

```
GET    /api/auth/profile        - Get current user profile
POST   /api/auth/logout         - User logout

# User Management (ADMIN only)
GET    /api/users               - List all users
GET    /api/users/:id           - Get user details
POST   /api/users               - Create user
PUT    /api/users/:id           - Update user
DELETE /api/users/:id           - Delete user

# Device Management
GET    /api/devices             - List devices
GET    /api/devices/:id         - Get device details
POST   /api/devices             - Create device
PUT    /api/devices/:id         - Update device
DELETE /api/devices/:id         - Delete device

# Maintenance Requests
GET    /api/maintenance         - List maintenance requests
GET    /api/maintenance/:id     - Get request details
POST   /api/maintenance         - Create request
PUT    /api/maintenance/:id     - Update request
DELETE /api/maintenance/:id     - Cancel request

# Inventory Management
GET    /api/inventory           - List inventory items
GET    /api/inventory/:id       - Get item details
POST   /api/inventory           - Create item
PUT    /api/inventory/:id       - Update item
DELETE /api/inventory/:id       - Delete item

# Notifications
GET    /api/notifications       - List notifications
POST   /api/notifications/:id/read - Mark as read

# AI Assistant
POST   /api/ai/consult          - Get AI consultation

# Reports (ADMIN & MANAGER only)
GET    /api/reports/devices     - Device status report
GET    /api/reports/maintenance - Maintenance report
GET    /api/reports/inventory   - Inventory report
GET    /api/reports/staff       - Staff performance report
```

## Authorization Levels

```
ADMIN
  └─ Full access to all endpoints
  └─ User management
  └─ System reports
  └─ Configuration

MANAGER
  └─ Device management
  └─ Maintenance request approval
  └─ Inventory management
  └─ Department reports

MAINTENANCE_STAFF
  └─ View devices
  └─ View maintenance requests
  └─ Update maintenance status
  └─ Request inventory items
  └─ Access AI consultation

USER
  └─ View own devices
  └─ Create maintenance requests
  └─ View device history
  └─ Request device allocation
```

## Configuration

### Environment Variables

```
GATEWAY_PORT=3000
JWT_SECRET=your_secret_key
JWT_EXPIRY=7d

# Service URLs (auto-discovered)
USER_SERVICE_URL=http://user-service:3001
DEVICE_SERVICE_URL=http://device-service:3002
MAINTENANCE_SERVICE_URL=http://maintenance-service:3003
INVENTORY_SERVICE_URL=http://inventory-service:3004
NOTIFICATION_SERVICE_URL=http://notification-service:3005
AI_SERVICE_URL=http://ai-assistant-service:3006
REPORT_SERVICE_URL=http://report-service:3007
```

## Error Responses

All error responses follow the standard format:

```json
{
  "success": false,
  "status": 401,
  "message": "Unauthorized",
  "error": "UNAUTHORIZED",
  "timestamp": "2024-07-18T10:00:00Z"
}
```

## Rate Limiting (Future Implementation)

- Per-user: 100 requests/minute
- Per-IP: 1000 requests/minute
- Per-service: Configurable

## Monitoring & Logging

- All requests logged with:
  - Timestamp
  - Method, Path
  - Status Code
  - Response Time
  - User ID (if authenticated)

## Service Health Check

```bash
GET /status
```

Response:
```json
{
  "success": true,
  "status": 200,
  "message": "Service status retrieved",
  "data": {
    "USER_SERVICE": true,
    "DEVICE_SERVICE": true,
    "MAINTENANCE_SERVICE": true,
    "INVENTORY_SERVICE": true,
    "NOTIFICATION_SERVICE": true,
    "AI_SERVICE": true,
    "REPORT_SERVICE": true
  }
}
```

---

**Version**: 1.0.0  
**Last Updated**: 2024-07-18
