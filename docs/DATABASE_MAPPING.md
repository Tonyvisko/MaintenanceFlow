# Database Mapping - Prisma / PostgreSQL

## 1. Core Entities

### User
```prisma
model User {
  id String @id @default(uuid())
  email String @unique
  username String @unique
  fullName String
  password String?
  phone String?
  role Role @default(USER)
  status UserStatus @default(PENDING_ACTIVATION)
  departmentId String?
  department Department? @relation(fields: [departmentId], references: [id])
  permissions String[]
  activationToken String?
  activationTokenExpiresAt DateTime?
  emailVerified Boolean @default(false)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

### Department
```prisma
model Department {
  id String @id @default(uuid())
  name String
  code String @unique
  description String?
  parentDepartmentId String?
  parentDepartment Department? @relation("DepartmentHierarchy", fields: [parentDepartmentId], references: [id])
  children Department[] @relation("DepartmentHierarchy")
  users User[]
  devices Device[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

### Device
```prisma
model Device {
  id String @id @default(uuid())
  code String @unique
  name String
  category String
  status DeviceStatus @default(ACTIVE)
  location String?
  departmentId String?
  department Department? @relation(fields: [departmentId], references: [id])
  manufacturer String?
  model String?
  serialNumber String?
  qrCode String?
  purchaseDate DateTime?
  warrantyDate DateTime?
  maintenanceRequests MaintenanceRequest[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

### MaintenanceRequest
```prisma
model MaintenanceRequest {
  id String @id @default(uuid())
  deviceId String
  device Device @relation(fields: [deviceId], references: [id])
  title String
  description String
  requestType RequestType @default(CORRECTIVE)
  priority Priority @default(MEDIUM)
  status MaintenanceStatus @default(PENDING_REVIEW)
  reportedByUserId String
  assignedToUserId String?
  assignedToUser User? @relation(fields: [assignedToUserId], references: [id])
  actualCost Float?
  solution String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

### InventoryItem
```prisma
model InventoryItem {
  id String @id @default(uuid())
  name String
  sku String @unique
  category String
  unit String
  stockQuantity Int @default(0)
  minimumStock Int @default(0)
  unitPrice Float?
  supplier String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

### InventoryTransaction
```prisma
model InventoryTransaction {
  id String @id @default(uuid())
  itemId String
  type TransactionType
  quantity Int
  unitPrice Float?
  supplier String?
  note String?
  requestId String?
  createdAt DateTime @default(now())
}
```

### Notification
```prisma
model Notification {
  id String @id @default(uuid())
  recipientId String
  title String
  message String
  type String
  read Boolean @default(false)
  createdAt DateTime @default(now())
}
```

## 2. Suggested Enum Values

```prisma
enum Role {
  ADMIN
  MANAGER
  MAINTENANCE_STAFF
  USER
}

enum UserStatus {
  ACTIVE
  INACTIVE
  SUSPENDED
  PENDING_ACTIVATION
}

enum DeviceStatus {
  ACTIVE
  IN_MAINTENANCE
  OUT_OF_SERVICE
  RETIRED
}

enum MaintenanceStatus {
  PENDING_REVIEW
  APPROVED
  REJECTED
  ASSIGNED
  IN_PROGRESS
  COMPLETED
  PENDING_APPROVAL
  CLOSED
}

enum RequestType {
  CORRECTIVE
  PREVENTIVE
}

enum Priority {
  LOW
  MEDIUM
  HIGH
  URGENT
}

enum TransactionType {
  IMPORT
  EXPORT
}
```
