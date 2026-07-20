# API Specification - Maintenance Management System

## 1. Overview

This document defines the RESTful API contract for the Maintenance Management System built with ExpressJS, NodeJS, PostgreSQL, Prisma, RabbitMQ, JWT, Docker, and microservices.

- Base URL: `/api/v1`
- Gateway route prefix: `/api/v1`
- All services should return a unified JSON envelope.
- Authentication is based on JWT Bearer tokens.
- Admin-created accounts are the only allowed registration path.

## 2. Standard Response Format

### Success Response

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {
    "id": "uuid"
  },
  "timestamp": "2026-07-20T10:00:00.000Z"
}
```

### Success List Response

```json
{
  "success": true,
  "message": "List retrieved successfully",
  "data": {
    "items": [],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 100,
      "totalPages": 10
    }
  },
  "timestamp": "2026-07-20T10:00:00.000Z"
}
```

### Error Response

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request payload",
    "details": []
  },
  "timestamp": "2026-07-20T10:00:00.000Z"
}
```

---

# Auth Service

## 1. Login

### Description
Authenticate user and issue access and refresh tokens.

### Endpoint
`/api/v1/auth/login`

### Method
`POST`

### Authentication Required
No

### Roles Allowed
All roles, but only active accounts can login.

### Business Rules
- Users cannot self-register.
- Admin creates user account first.
- Accounts pending activation cannot login.
- Password must be verified against stored hash.

### Request Body
```json
{
  "email": "admin@maintenanceflow.com",
  "password": "admin123"
}
```

### Success Response
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "eyJhbGciOi...",
    "refreshToken": "eyJhbGciOi...",
    "user": {
      "id": "uuid",
      "email": "admin@maintenanceflow.com",
      "username": "admin",
      "fullName": "System Administrator",
      "role": "ADMIN",
      "permissions": ["user.read", "device.read"],
      "status": "ACTIVE"
    }
  }
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Invalid email or password"
  }
}
```

### Validation Rules
- `email` must be valid.
- `password` must be non-empty.

### Notes
- Access token expiry: 15 minutes.
- Refresh token expiry: 7 days.

---

## 2. Logout

### Description
Invalidate current session token on the server-side.

### Endpoint
`/api/v1/auth/logout`

### Method
`POST`

### Authentication Required
Yes

### Roles Allowed
All authenticated roles

### Business Rules
- Token should be marked revoked or removed from refresh store.

### Request Body
```json
{
  "refreshToken": "eyJhbGciOi..."
}
```

### Success Response
```json
{
  "success": true,
  "message": "Logout successful"
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "INVALID_TOKEN",
    "message": "Refresh token is invalid"
  }
}
```

---

## 3. Refresh Token

### Description
Issue a new access token using a valid refresh token.

### Endpoint
`/api/v1/auth/refresh`

### Method
`POST`

### Authentication Required
No (refresh token in body)

### Roles Allowed
All roles

### Business Rules
- Refresh token must be valid and not expired.

### Request Body
```json
{
  "refreshToken": "eyJhbGciOi..."
}
```

### Success Response
```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "eyJhbGciOi..."
  }
}
```

---

## 4. Activate Account

### Description
Allow a newly created user to set password for the first time using the activation link.

### Endpoint
`/api/v1/auth/activate`

### Method
`POST`

### Authentication Required
No

### Roles Allowed
Public

### Business Rules
- Activation token must be valid and not expired.
- Password must be set only once.
- After activation, account becomes ACTIVE and emailVerified = true.

### Request Body
```json
{
  "token": "activation_token_here",
  "password": "NewPassword123",
  "confirmPassword": "NewPassword123"
}
```

### Success Response
```json
{
  "success": true,
  "message": "Account activated successfully",
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "status": "ACTIVE"
  }
}
```

---

## 5. Forgot Password

### Description
Send a password reset link to the email address.

### Endpoint
`/api/v1/auth/forgot-password`

### Method
`POST`

### Authentication Required
No

### Roles Allowed
Public

### Business Rules
- If email exists, send reset link.
- Response should be generic for security.

### Request Body
```json
{
  "email": "user@example.com"
}
```

### Success Response
```json
{
  "success": true,
  "message": "If the email exists, a reset link has been sent"
}
```

---

## 6. Reset Password

### Description
Reset password using a one-time reset token.

### Endpoint
`/api/v1/auth/reset-password`

### Method
`POST`

### Authentication Required
No

### Roles Allowed
Public

### Request Body
```json
{
  "token": "reset_token_here",
  "password": "NewPassword123",
  "confirmPassword": "NewPassword123"
}
```

### Success Response
```json
{
  "success": true,
  "message": "Password reset successfully"
}
```

---

## 7. Change Password

### Description
Change password for the authenticated user.

### Endpoint
`/api/v1/auth/change-password`

### Method
`POST`

### Authentication Required
Yes

### Roles Allowed
All authenticated roles

### Request Body
```json
{
  "oldPassword": "OldPassword123",
  "newPassword": "NewPassword123",
  "confirmPassword": "NewPassword123"
}
```

### Success Response
```json
{
  "success": true,
  "message": "Password changed successfully"
}
```

---

# User Service

## 1. Admin Create User

### Description
Admin creates a new account for a user. This is the only supported registration path.

### Endpoint
`/api/v1/users`

### Method
`POST`

### Authentication Required
Yes

### Roles Allowed
`ADMIN`

### Business Rules
- Admin cannot create duplicate email or username.
- New user is created in `PENDING_ACTIVATION` state.
- Activation token is generated.
- Notification Service is triggered to send activation email.

### Request Body
```json
{
  "email": "staff@example.com",
  "username": "staff01",
  "fullName": "Nguyễn Văn Staff",
  "departmentId": "uuid",
  "role": "MAINTENANCE_STAFF",
  "permissions": [
    "maintenance.read",
    "maintenance.update",
    "device.read"
  ]
}
```

### Success Response
```json
{
  "success": true,
  "message": "User created successfully",
  "data": {
    "id": "uuid",
    "email": "staff@example.com",
    "username": "staff01",
    "fullName": "Nguyễn Văn Staff",
    "role": "MAINTENANCE_STAFF",
    "status": "PENDING_ACTIVATION",
    "departmentId": "uuid"
  }
}
```

---

## 2. Get Users

### Description
Get a paginated list of users with filtering, search, and sorting.

### Endpoint
`/api/v1/users`

### Method
`GET`

### Authentication Required
Yes

### Roles Allowed
`ADMIN`, `MANAGER`

### Query Parameters
```json
{
  "search": "nguyen",
  "role": "MAINTENANCE_STAFF",
  "status": "ACTIVE",
  "departmentId": "uuid",
  "page": 1,
  "limit": 10,
  "sortBy": "createdAt",
  "sortOrder": "desc"
}
```

### Success Response
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "uuid",
        "email": "staff@example.com",
        "username": "staff01",
        "fullName": "Nguyễn Văn Staff",
        "role": "MAINTENANCE_STAFF",
        "status": "ACTIVE"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 25,
      "totalPages": 3
    }
  }
}
```

---

## 3. Get User By ID

### Endpoint
`/api/v1/users/:id`

### Method
`GET`

### Authentication Required
Yes

### Roles Allowed
`ADMIN`, `MANAGER`, `MAINTENANCE_STAFF` (self or same department)

### Success Response
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "staff@example.com",
    "username": "staff01",
    "fullName": "Nguyễn Văn Staff",
    "role": "MAINTENANCE_STAFF",
    "department": {
      "id": "uuid",
      "name": "Maintenance"
    }
  }
}
```

---

## 4. Update User

### Endpoint
`/api/v1/users/:id`

### Method
`PATCH`

### Authentication Required
Yes

### Roles Allowed
`ADMIN`, `MANAGER` (limited fields)

### Request Body
```json
{
  "fullName": "Nguyễn Văn Staff 2",
  "phone": "0909123456",
  "departmentId": "uuid",
  "role": "MANAGER"
}
```

### Success Response
```json
{
  "success": true,
  "message": "User updated successfully",
  "data": {
    "id": "uuid",
    "fullName": "Nguyễn Văn Staff 2"
  }
}
```

---

## 5. Change User Status

### Endpoint
`/api/v1/users/:id/status`

### Method
`PATCH`

### Authentication Required
Yes

### Roles Allowed
`ADMIN`

### Request Body
```json
{
  "status": "ACTIVE"
}
```

### Success Response
```json
{
  "success": true,
  "message": "User status updated successfully"
}
```

---

# Department Service

## 1. Create Department

### Endpoint
`/api/v1/departments`

### Method
`POST`

### Authentication Required
Yes

### Roles Allowed
`ADMIN`

### Request Body
```json
{
  "name": "Maintenance",
  "code": "MT",
  "description": "Maintenance department",
  "parentDepartmentId": null
}
```

### Success Response
```json
{
  "success": true,
  "message": "Department created successfully",
  "data": {
    "id": "uuid",
    "name": "Maintenance",
    "code": "MT",
    "active": true
  }
}
```

---

## 2. Get Departments

### Endpoint
`/api/v1/departments`

### Method
`GET`

### Authentication Required
Yes

### Roles Allowed
All authenticated roles

### Query Parameters
```json
{
  "search": "maint",
  "active": true,
  "page": 1,
  "limit": 20,
  "sortBy": "name",
  "sortOrder": "asc"
}
```

### Success Response
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "uuid",
        "name": "Maintenance",
        "code": "MT",
        "parentDepartmentId": null
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 5,
      "totalPages": 1
    }
  }
}
```

---

## 3. Get Department By ID

### Endpoint
`/api/v1/departments/:id`

### Method
`GET`

### Authentication Required
Yes

### Roles Allowed
All authenticated roles

### Success Response
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Maintenance",
    "code": "MT",
    "description": "Maintenance department",
    "children": []
  }
}
```

---

## 4. Update Department

### Endpoint
`/api/v1/departments/:id`

### Method
`PATCH`

### Authentication Required
Yes

### Roles Allowed
`ADMIN`

### Request Body
```json
{
  "name": "Maintenance & Repair",
  "description": "Updated description"
}
```

---

# Device Service

## 1. Create Device

### Endpoint
`/api/v1/devices`

### Method
`POST`

### Authentication Required
Yes

### Roles Allowed
`ADMIN`, `MANAGER`

### Request Body
```json
{
  "name": "Laptop Dell Latitude",
  "code": "DEV-001",
  "category": "IT",
  "departmentId": "uuid",
  "location": "Room 101",
  "purchaseDate": "2024-01-01",
  "warrantyDate": "2026-01-01",
  "manufacturer": "Dell",
  "model": "Latitude 7420",
  "serialNumber": "SN123456"
}
```

### Success Response
```json
{
  "success": true,
  "message": "Device created successfully",
  "data": {
    "id": "uuid",
    "code": "DEV-001",
    "status": "ACTIVE",
    "qrCode": "https://.../qr/DEV-001"
  }
}
```

---

## 2. Get Devices

### Endpoint
`/api/v1/devices`

### Method
`GET`

### Authentication Required
Yes

### Roles Allowed
All authenticated roles

### Query Parameters
```json
{
  "search": "laptop",
  "departmentId": "uuid",
  "status": "ACTIVE",
  "page": 1,
  "limit": 20,
  "sortBy": "createdAt",
  "sortOrder": "desc"
}
```

### Success Response
```json
{
  "success": true,
  "data": {
    "items": [],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 15,
      "totalPages": 1
    }
  }
}
```

---

## 3. Get Device By ID

### Endpoint
`/api/v1/devices/:id`

### Method
`GET`

### Authentication Required
Yes

### Roles Allowed
All authenticated roles

### Success Response
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Laptop Dell Latitude",
    "code": "DEV-001",
    "status": "ACTIVE",
    "department": {
      "id": "uuid",
      "name": "Maintenance"
    }
  }
}
```

---

## 4. Update Device

### Endpoint
`/api/v1/devices/:id`

### Method
`PATCH`

### Authentication Required
Yes

### Roles Allowed
`ADMIN`, `MANAGER`

### Request Body
```json
{
  "location": "Room 202",
  "status": "MAINTENANCE"
}
```

---

## 5. Generate QR Code

### Endpoint
`/api/v1/devices/:id/qr`

### Method
`GET`

### Authentication Required
Yes

### Roles Allowed
All authenticated roles

### Success Response
```json
{
  "success": true,
  "data": {
    "qrCodeUrl": "https://.../qr/DEV-001",
    "deviceId": "uuid"
  }
}
```

---

## 6. Get Device Maintenance History

### Endpoint
`/api/v1/devices/:id/maintenance-history`

### Method
`GET`

### Authentication Required
Yes

### Roles Allowed
All authenticated roles

### Success Response
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "requestId": "uuid",
        "title": "Battery replacement",
        "status": "CLOSED",
        "createdAt": "2026-01-15T00:00:00.000Z"
      }
    ]
  }
}
```

---

## 7. Get Device Repair History

### Endpoint
`/api/v1/devices/:id/repair-history`

### Method
`GET`

### Authentication Required
Yes

### Roles Allowed
All authenticated roles

### Success Response
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "requestId": "uuid",
        "technicianName": "Nguyễn Văn A",
        "result": "Fixed"
      }
    ]
  }
}
```

---

# Maintenance Service

## 1. Create Maintenance Request

### Description
Create a request for corrective or preventive maintenance.

### Endpoint
`/api/v1/maintenance-requests`

### Method
`POST`

### Authentication Required
Yes

### Roles Allowed
`USER`, `MAINTENANCE_STAFF`, `MANAGER`, `ADMIN`

### Business Rules
- Request starts in `PENDING_REVIEW` state.
- Devices must be existing and active.
- Affected department is derived from the device or request.

### Request Body
```json
{
  "deviceId": "uuid",
  "title": "Laptop battery replacement",
  "description": "Battery drains quickly",
  "requestType": "CORRECTIVE",
  "priority": "HIGH",
  "reportedByUserId": "uuid"
}
```

### Success Response
```json
{
  "success": true,
  "message": "Maintenance request created successfully",
  "data": {
    "id": "uuid",
    "status": "PENDING_REVIEW",
    "priority": "HIGH"
  }
}
```

---

## 2. Get Maintenance Requests

### Endpoint
`/api/v1/maintenance-requests`

### Method
`GET`

### Authentication Required
Yes

### Roles Allowed
All authenticated roles

### Query Parameters
```json
{
  "search": "battery",
  "status": "PENDING_REVIEW",
  "priority": "HIGH",
  "assignedTo": "uuid",
  "deviceId": "uuid",
  "page": 1,
  "limit": 10,
  "sortBy": "createdAt",
  "sortOrder": "desc"
}
```

### Success Response
```json
{
  "success": true,
  "data": {
    "items": [],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 24,
      "totalPages": 3
    }
  }
}
```

---

## 3. Get Maintenance Request By ID

### Endpoint
`/api/v1/maintenance-requests/:id`

### Method
`GET`

### Authentication Required
Yes

### Roles Allowed
All authenticated roles with appropriate scope

### Success Response
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "title": "Laptop battery replacement",
    "status": "ASSIGNED",
    "priority": "HIGH",
    "device": {
      "id": "uuid",
      "code": "DEV-001"
    },
    "assignedTo": {
      "id": "uuid",
      "fullName": "Nguyễn Văn A"
    }
  }
}
```

---

## 4. Approve Maintenance Request

### Endpoint
`/api/v1/maintenance-requests/:id/approve`

### Method
`PATCH`

### Authentication Required
Yes

### Roles Allowed
`MANAGER`, `ADMIN`

### Business Rules
- Allowed only from `PENDING_REVIEW`.
- Transition to `APPROVED` or `REJECTED`.

### Request Body
```json
{
  "decision": "APPROVED",
  "comment": "Approved by manager"
}
```

### Success Response
```json
{
  "success": true,
  "message": "Maintenance request approved"
}
```

---

## 5. Assign Technician

### Endpoint
`/api/v1/maintenance-requests/:id/assign`

### Method
`PATCH`

### Authentication Required
Yes

### Roles Allowed
`MANAGER`, `ADMIN`

### Business Rules
- Allowed only from `APPROVED`.
- Transition to `ASSIGNED`.

### Request Body
```json
{
  "technicianId": "uuid",
  "assignedAt": "2026-07-20T10:00:00.000Z"
}
```

### Success Response
```json
{
  "success": true,
  "message": "Technician assigned successfully"
}
```

---

## 6. Start Repair

### Endpoint
`/api/v1/maintenance-requests/:id/start`

### Method
`PATCH`

### Authentication Required
Yes

### Roles Allowed
`MAINTENANCE_STAFF`

### Business Rules
- Allowed only from `ASSIGNED`.
- Transition to `IN_PROGRESS`.

### Success Response
```json
{
  "success": true,
  "message": "Maintenance started"
}
```

---

## 7. Complete Maintenance

### Endpoint
`/api/v1/maintenance-requests/:id/complete`

### Method
`PATCH`

### Authentication Required
Yes

### Roles Allowed
`MAINTENANCE_STAFF`

### Business Rules
- Allowed only from `IN_PROGRESS`.
- Transition to `COMPLETED`.

### Request Body
```json
{
  "actualCost": 250000,
  "solution": "Replaced battery and updated firmware",
  "notes": "Device tested successfully"
}
```

### Success Response
```json
{
  "success": true,
  "message": "Maintenance completed"
}
```

---

## 8. Approve Completion

### Endpoint
`/api/v1/maintenance-requests/:id/approve-completion`

### Method
`PATCH`

### Authentication Required
Yes

### Roles Allowed
`MANAGER`, `ADMIN`

### Business Rules
- Allowed only from `COMPLETED`.
- Transition to `PENDING_APPROVAL` then `CLOSED` after approval.

### Request Body
```json
{
  "decision": "APPROVED"
}
```

### Success Response
```json
{
  "success": true,
  "message": "Completion approved"
}
```

---

## 9. Close Maintenance Request

### Endpoint
`/api/v1/maintenance-requests/:id/close`

### Method
`PATCH`

### Authentication Required
Yes

### Roles Allowed
`MANAGER`, `ADMIN`

### Business Rules
- Allowed only after final approval.
- Transition to `CLOSED`.

### Success Response
```json
{
  "success": true,
  "message": "Maintenance request closed"
}
```

---

## 10. Update Maintenance Status

### Endpoint
`/api/v1/maintenance-requests/:id/status`

### Method
`PATCH`

### Authentication Required
Yes

### Roles Allowed
`ADMIN`, `MANAGER`, `MAINTENANCE_STAFF`

### Request Body
```json
{
  "status": "IN_PROGRESS"
}
```

### Success Response
```json
{
  "success": true,
  "message": "Status updated successfully"
}
```

---

# Inventory Service

## 1. Create Inventory Item

### Endpoint
`/api/v1/inventory/items`

### Method
`POST`

### Authentication Required
Yes

### Roles Allowed
`ADMIN`, `MANAGER`

### Request Body
```json
{
  "name": "Battery 18650",
  "sku": "BAT-001",
  "category": "SPARE_PART",
  "unit": "pcs",
  "stockQuantity": 50,
  "minimumStock": 10,
  "unitPrice": 50000,
  "supplier": "Supplier A"
}
```

### Success Response
```json
{
  "success": true,
  "message": "Inventory item created successfully",
  "data": {
    "id": "uuid",
    "sku": "BAT-001",
    "stockQuantity": 50
  }
}
```

---

## 2. Get Inventory Items

### Endpoint
`/api/v1/inventory/items`

### Method
`GET`

### Authentication Required
Yes

### Roles Allowed
All authenticated roles

### Query Parameters
```json
{
  "search": "battery",
  "category": "SPARE_PART",
  "lowStock": true,
  "page": 1,
  "limit": 20,
  "sortBy": "stockQuantity",
  "sortOrder": "asc"
}
```

### Success Response
```json
{
  "success": true,
  "data": {
    "items": [],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 12,
      "totalPages": 1
    }
  }
}
```

---

## 3. Import Stock

### Endpoint
`/api/v1/inventory/import`

### Method
`POST`

### Authentication Required
Yes

### Roles Allowed
`ADMIN`, `MANAGER`

### Request Body
```json
{
  "itemId": "uuid",
  "quantity": 20,
  "unitPrice": 48000,
  "supplier": "Supplier A",
  "note": "Monthly supply"
}
```

### Success Response
```json
{
  "success": true,
  "message": "Stock imported successfully"
}
```

---

## 4. Export Stock

### Endpoint
`/api/v1/inventory/export`

### Method
`POST`

### Authentication Required
Yes

### Roles Allowed
`ADMIN`, `MANAGER`, `MAINTENANCE_STAFF`

### Request Body
```json
{
  "itemId": "uuid",
  "quantity": 3,
  "requestId": "uuid",
  "note": "Used for battery replacement"
}
```

### Success Response
```json
{
  "success": true,
  "message": "Stock exported successfully"
}
```

---

## 5. Get Stock Summary

### Endpoint
`/api/v1/inventory/stock`

### Method
`GET`

### Authentication Required
Yes

### Roles Allowed
All authenticated roles

### Success Response
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "itemId": "uuid",
        "name": "Battery 18650",
        "stockQuantity": 47,
        "minimumStock": 10
      }
    ]
  }
}
```

---

## 6. Get Inventory Transactions

### Endpoint
`/api/v1/inventory/transactions`

### Method
`GET`

### Authentication Required
Yes

### Roles Allowed
`ADMIN`, `MANAGER`

### Query Parameters
```json
{
  "itemId": "uuid",
  "type": "IMPORT",
  "page": 1,
  "limit": 20
}
```

### Success Response
```json
{
  "success": true,
  "data": {
    "items": [],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 100,
      "totalPages": 5
    }
  }
}
```

---

# Notification Service

## 1. Send Email Notification

### Endpoint
`/api/v1/notifications/email`

### Method
`POST`

### Authentication Required
Yes

### Roles Allowed
`ADMIN`, `MANAGER`, `MAINTENANCE_STAFF`

### Request Body
```json
{
  "to": "user@example.com",
  "subject": "Account activation",
  "template": "activation",
  "payload": {
    "activationLink": "https://app/activate?token=abc"
  }
}
```

### Success Response
```json
{
  "success": true,
  "message": "Email notification queued successfully"
}
```

---

## 2. Create In-App Notification

### Endpoint
`/api/v1/notifications`

### Method
`POST`

### Authentication Required
Yes

### Roles Allowed
`ADMIN`, `MANAGER`, `MAINTENANCE_STAFF`

### Request Body
```json
{
  "recipientId": "uuid",
  "title": "New maintenance request",
  "message": "A new request has been assigned to you",
  "type": "MAINTENANCE_ASSIGNED"
}
```

### Success Response
```json
{
  "success": true,
  "message": "Notification created successfully",
  "data": {
    "id": "uuid"
  }
}
```

---

## 3. Get Notifications

### Endpoint
`/api/v1/notifications`

### Method
`GET`

### Authentication Required
Yes

### Roles Allowed
All authenticated roles

### Query Parameters
```json
{
  "page": 1,
  "limit": 20,
  "read": false,
  "sortBy": "createdAt",
  "sortOrder": "desc"
}
```

### Success Response
```json
{
  "success": true,
  "data": {
    "items": [],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 8,
      "totalPages": 1
    }
  }
}
```

---

## 4. Mark Notification as Read

### Endpoint
`/api/v1/notifications/:id/read`

### Method
`PATCH`

### Authentication Required
Yes

### Roles Allowed
All authenticated roles

### Success Response
```json
{
  "success": true,
  "message": "Notification marked as read"
}
```

---

## 5. Get Unread Notification Count

### Endpoint
`/api/v1/notifications/unread-count`

### Method
`GET`

### Authentication Required
Yes

### Roles Allowed
All authenticated roles

### Success Response
```json
{
  "success": true,
  "data": {
    "unreadCount": 3
  }
}
```

---

# Report Service

## 1. Dashboard Summary

### Endpoint
`/api/v1/reports/dashboard`

### Method
`GET`

### Authentication Required
Yes

### Roles Allowed
`ADMIN`, `MANAGER`

### Query Parameters
```json
{
  "fromDate": "2026-01-01",
  "toDate": "2026-07-20"
}
```

### Success Response
```json
{
  "success": true,
  "data": {
    "totalDevices": 120,
    "activeDevices": 98,
    "maintenanceRequests": 45,
    "completedRequests": 31,
    "pendingRequests": 8
  }
}
```

---

## 2. Device Statistics Report

### Endpoint
`/api/v1/reports/devices`

### Method
`GET`

### Authentication Required
Yes

### Roles Allowed
`ADMIN`, `MANAGER`

### Query Parameters
```json
{
  "departmentId": "uuid",
  "fromDate": "2026-01-01",
  "toDate": "2026-07-20"
}
```

### Success Response
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "department": "Maintenance",
        "totalDevices": 20,
        "activeDevices": 18,
        "maintenanceDevices": 2
      }
    ]
  }
}
```

---

## 3. Maintenance Statistics Report

### Endpoint
`/api/v1/reports/maintenance`

### Method
`GET`

### Authentication Required
Yes

### Roles Allowed
`ADMIN`, `MANAGER`

### Success Response
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "month": "2026-07",
        "totalRequests": 10,
        "completed": 8,
        "overdue": 2
      }
    ]
  }
}
```

---

## 4. Technician Performance Report

### Endpoint
`/api/v1/reports/technicians`

### Method
`GET`

### Authentication Required
Yes

### Roles Allowed
`ADMIN`, `MANAGER`

### Success Response
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "technicianId": "uuid",
        "fullName": "Nguyễn Văn A",
        "completedRequests": 12,
        "avgResolutionHours": 18
      }
    ]
  }
}
```

---

## 5. Cost Report

### Endpoint
`/api/v1/reports/costs`

### Method
`GET`

### Authentication Required
Yes

### Roles Allowed
`ADMIN`, `MANAGER`

### Success Response
```json
{
  "success": true,
  "data": {
    "totalCost": 12500000,
    "avgCostPerRequest": 450000,
    "items": []
  }
}
```

---

## 6. Time-Based Report Export

### Endpoint
`/api/v1/reports/export`

### Method
`GET`

### Authentication Required
Yes

### Roles Allowed
`ADMIN`, `MANAGER`

### Query Parameters
```json
{
  "type": "maintenance",
  "fromDate": "2026-01-01",
  "toDate": "2026-07-20",
  "format": "csv"
}
```

### Success Response
```json
{
  "success": true,
  "data": {
    "downloadUrl": "https://storage/.../report.csv"
  }
}
```

---

## Endpoint Summary Table

| Service | Method | Endpoint | Description |
|---|---|---|---|
| Auth | POST | `/api/v1/auth/login` | Login |
| Auth | POST | `/api/v1/auth/logout` | Logout |
| Auth | POST | `/api/v1/auth/refresh` | Refresh token |
| Auth | POST | `/api/v1/auth/activate` | Activate account |
| Auth | POST | `/api/v1/auth/forgot-password` | Forgot password |
| Auth | POST | `/api/v1/auth/reset-password` | Reset password |
| Auth | POST | `/api/v1/auth/change-password` | Change password |
| User | POST | `/api/v1/users` | Admin create user |
| User | GET | `/api/v1/users` | Get users |
| User | GET | `/api/v1/users/:id` | Get user by id |
| User | PATCH | `/api/v1/users/:id` | Update user |
| User | PATCH | `/api/v1/users/:id/status` | Change user status |
| Department | POST | `/api/v1/departments` | Create department |
| Department | GET | `/api/v1/departments` | Get departments |
| Department | GET | `/api/v1/departments/:id` | Get department by id |
| Department | PATCH | `/api/v1/departments/:id` | Update department |
| Device | POST | `/api/v1/devices` | Create device |
| Device | GET | `/api/v1/devices` | Get devices |
| Device | GET | `/api/v1/devices/:id` | Get device by id |
| Device | PATCH | `/api/v1/devices/:id` | Update device |
| Device | GET | `/api/v1/devices/:id/qr` | Generate QR |
| Device | GET | `/api/v1/devices/:id/maintenance-history` | Maintenance history |
| Device | GET | `/api/v1/devices/:id/repair-history` | Repair history |
| Maintenance | POST | `/api/v1/maintenance-requests` | Create request |
| Maintenance | GET | `/api/v1/maintenance-requests` | List requests |
| Maintenance | GET | `/api/v1/maintenance-requests/:id` | Get request detail |
| Maintenance | PATCH | `/api/v1/maintenance-requests/:id/approve` | Approve request |
| Maintenance | PATCH | `/api/v1/maintenance-requests/:id/assign` | Assign technician |
| Maintenance | PATCH | `/api/v1/maintenance-requests/:id/start` | Start repair |
| Maintenance | PATCH | `/api/v1/maintenance-requests/:id/complete` | Complete repair |
| Maintenance | PATCH | `/api/v1/maintenance-requests/:id/approve-completion` | Approve completion |
| Maintenance | PATCH | `/api/v1/maintenance-requests/:id/close` | Close request |
| Inventory | POST | `/api/v1/inventory/items` | Create item |
| Inventory | GET | `/api/v1/inventory/items` | List items |
| Inventory | POST | `/api/v1/inventory/import` | Import stock |
| Inventory | POST | `/api/v1/inventory/export` | Export stock |
| Inventory | GET | `/api/v1/inventory/stock` | Stock summary |
| Inventory | GET | `/api/v1/inventory/transactions` | Inventory transactions |
| Notification | POST | `/api/v1/notifications/email` | Send email |
| Notification | POST | `/api/v1/notifications` | Create notification |
| Notification | GET | `/api/v1/notifications` | List notifications |
| Notification | PATCH | `/api/v1/notifications/:id/read` | Mark as read |
| Notification | GET | `/api/v1/notifications/unread-count` | Unread count |
| Report | GET | `/api/v1/reports/dashboard` | Dashboard |
| Report | GET | `/api/v1/reports/devices` | Device report |
| Report | GET | `/api/v1/reports/maintenance` | Maintenance report |
| Report | GET | `/api/v1/reports/technicians` | Technicians report |
| Report | GET | `/api/v1/reports/costs` | Cost report |
| Report | GET | `/api/v1/reports/export` | Export report |
