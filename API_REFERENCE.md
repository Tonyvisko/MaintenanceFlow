# API Reference Documentation

## Base URL

```
http://localhost:3000
```

All requests require `Content-Type: application/json` header.

---

## Authentication

### Login

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@maintenanceflow.com",
  "password": "admin123"
}
```

**Response (200 OK):**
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

### Register

```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "newuser@example.com",
  "password": "securepassword",
  "username": "newuser",
  "fullName": "New User"
}
```

### Refresh Token

```http
POST /api/auth/refresh
Content-Type: application/json

{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Get Profile

```http
GET /api/auth/profile
Authorization: Bearer <token>
```

### Logout

```http
POST /api/auth/logout
Authorization: Bearer <token>
```

---

## User Management (ADMIN Only)

### List All Users

```http
GET /api/users
Authorization: Bearer <admin_token>
```

### Get User Details

```http
GET /api/users/:id
Authorization: Bearer <admin_token>
```

### Create User

```http
POST /api/users
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "email": "user@example.com",
  "username": "username",
  "fullName": "User Name",
  "password": "password",
  "role": "MAINTENANCE_STAFF",
  "department": "IT"
}
```

### Update User

```http
PUT /api/users/:id
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "fullName": "Updated Name",
  "role": "MANAGER",
  "status": "ACTIVE"
}
```

### Delete User

```http
DELETE /api/users/:id
Authorization: Bearer <admin_token>
```

---

## Device Management

### List Devices

```http
GET /api/devices
Authorization: Bearer <token>
```

### Get Device Details

```http
GET /api/devices/:id
Authorization: Bearer <token>
```

### Create Device

```http
POST /api/devices
Authorization: Bearer <token>
Content-Type: application/json

{
  "code": "DEV-001",
  "name": "Dell Laptop",
  "category": "COMPUTER",
  "model": "XPS 13",
  "serialNumber": "SN123456"
}
```

### Update Device

```http
PUT /api/devices/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Name",
  "status": "IN_USE",
  "location": "Building A, Room 101"
}
```

### Delete Device

```http
DELETE /api/devices/:id
Authorization: Bearer <token>
```

---

## Maintenance Requests

### List Requests

```http
GET /api/maintenance
Authorization: Bearer <token>
```

### Get Request Details

```http
GET /api/maintenance/:id
Authorization: Bearer <token>
```

### Create Request

```http
POST /api/maintenance
Authorization: Bearer <token>
Content-Type: application/json

{
  "deviceId": "device_id",
  "requestType": "REPAIR",
  "description": "Device not working",
  "priority": "HIGH"
}
```

### Update Request

```http
PUT /api/maintenance/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "IN_PROGRESS",
  "assignedTo": "staff_id",
  "notes": "Started repair process"
}
```

### Approve Request (MANAGER Only)

```http
POST /api/maintenance/:id/approve
Authorization: Bearer <manager_token>
```

### Reject Request (MANAGER Only)

```http
POST /api/maintenance/:id/reject
Authorization: Bearer <manager_token>
Content-Type: application/json

{
  "reason": "Insufficient budget"
}
```

### Cancel Request

```http
POST /api/maintenance/:id/cancel
Authorization: Bearer <token>
Content-Type: application/json

{
  "reason": "Device already repaired"
}
```

---

## Inventory Management

### List Inventory Items

```http
GET /api/inventory
Authorization: Bearer <token>
```

### Get Inventory Item

```http
GET /api/inventory/:id
Authorization: Bearer <token>
```

### Create Inventory Item

```http
POST /api/inventory
Authorization: Bearer <token>
Content-Type: application/json

{
  "code": "INV-001",
  "name": "RAM 16GB DDR4",
  "category": "HARDWARE",
  "quantity": 10,
  "minThreshold": 5,
  "maxThreshold": 20,
  "unit": "PIECE",
  "price": 100
}
```

### Update Inventory Item

```http
PUT /api/inventory/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "quantity": 8,
  "minThreshold": 3,
  "price": 95
}
```

### Delete Inventory Item

```http
DELETE /api/inventory/:id
Authorization: Bearer <token>
```

### Get Low Stock Items

```http
GET /api/inventory/low-stock/list
Authorization: Bearer <token>
```

---

## Notifications

### Get Notifications

```http
GET /api/notifications
Authorization: Bearer <token>
```

### Get Single Notification

```http
GET /api/notifications/:id
Authorization: Bearer <token>
```

### Mark as Read

```http
POST /api/notifications/:id/read
Authorization: Bearer <token>
```

### Mark All as Read

```http
POST /api/notifications/read-all/mark
Authorization: Bearer <token>
```

### Delete Notification

```http
DELETE /api/notifications/:id
Authorization: Bearer <token>
```

---

## AI Assistance

### Get Consultation

```http
POST /api/ai/consult
Authorization: Bearer <token>
Content-Type: application/json

{
  "deviceId": "device_id",
  "issue": "Device not booting",
  "maintenanceHistory": ["repair_1", "repair_2"]
}
```

### Get Prediction

```http
POST /api/ai/predict
Authorization: Bearer <manager_token>
Content-Type: application/json

{
  "deviceId": "device_id",
  "usageHours": 2400,
  "lastMaintenanceDate": "2024-01-15"
}
```

### Get Chat History

```http
GET /api/ai/chat-history
Authorization: Bearer <token>
```

### Get Troubleshooting Guide

```http
GET /api/ai/troubleshoot/:issueType
Authorization: Bearer <token>
```

Issue types: `hardware`, `software`, `network`, or generic

---

## Reports (ADMIN & MANAGER Only)

### Device Status Report

```http
GET /api/reports/devices
Authorization: Bearer <manager_token>
```

### Maintenance Performance Report

```http
GET /api/reports/maintenance
Authorization: Bearer <manager_token>
```

### Inventory Report

```http
GET /api/reports/inventory
Authorization: Bearer <manager_token>
```

### Staff Performance Report

```http
GET /api/reports/staff
Authorization: Bearer <admin_token>
```

### Cost Analysis Report

```http
GET /api/reports/cost
Authorization: Bearer <manager_token>
```

### Export Report

```http
POST /api/reports/export
Authorization: Bearer <manager_token>
Content-Type: application/json

{
  "reportType": "devices",
  "format": "pdf"
}
```

Supported formats: `pdf`, `csv`, `json`, `xlsx`

---

## Health & Status

### Gateway Health

```http
GET /health
```

### Service Status

```http
GET /status
```

Returns health status of all microservices.

---

## Error Responses

All errors follow this format:

```json
{
  "success": false,
  "status": 400,
  "message": "Invalid request",
  "error": "BAD_REQUEST",
  "timestamp": "2024-07-18T10:00:00Z"
}
```

### Common Error Codes

| Code | Status | Description |
|------|--------|-------------|
| UNAUTHORIZED | 401 | Missing or invalid JWT token |
| FORBIDDEN | 403 | Insufficient permissions |
| NOT_FOUND | 404 | Resource not found |
| BAD_REQUEST | 400 | Invalid request data |
| CONFLICT | 409 | Resource already exists |
| INTERNAL_SERVER_ERROR | 500 | Server error |
| SERVICE_UNAVAILABLE | 503 | Service temporarily unavailable |

---

## Rate Limiting

Currently no rate limiting (implement in production):
- Per user: 100 requests/minute
- Per IP: 1000 requests/minute

---

## Pagination

Not yet implemented (for future versions):

```http
GET /api/devices?page=1&limit=20
```

---

## Examples

### Complete User Registration & Login Flow

```bash
# 1. Register new user
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePassword123",
    "username": "john_doe",
    "fullName": "John Doe"
  }'

# 2. Login to get token
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePassword123"
  }'

# Response will include token

# 3. Use token in protected requests
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

curl -X GET http://localhost:3000/api/auth/profile \
  -H "Authorization: Bearer $TOKEN"
```

### Device Management Workflow

```bash
TOKEN="your_jwt_token"

# 1. Create a device
DEVICE=$(curl -X POST http://localhost:3000/api/devices \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "code": "LAPTOP-001",
    "name": "Development Laptop",
    "category": "COMPUTER",
    "model": "MacBook Pro M2"
  }')

DEVICE_ID=$(echo $DEVICE | grep -o '"id":"[^"]*' | cut -d'"' -f4)

# 2. View device details
curl -X GET http://localhost:3000/api/devices/$DEVICE_ID \
  -H "Authorization: Bearer $TOKEN"

# 3. Update device
curl -X PUT http://localhost:3000/api/devices/$DEVICE_ID \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "location": "Building A, Floor 3",
    "manager": "manager_user_id"
  }'
```

---

**API Version**: 1.0.0  
**Last Updated**: 2024-07-18  
**Documentation Status**: Complete
