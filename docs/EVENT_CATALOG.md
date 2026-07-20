# Event Catalog - RabbitMQ

## 1. Core Event Types

| Event Name | Producer | Consumer | Purpose |
|---|---|---|---|
| UserCreated | User Service | Notification Service, Audit Service | Notify admin and send activation email |
| UserActivated | User Service | Notification Service | Inform user that account is active |
| PasswordResetRequested | Auth Service | Notification Service | Send reset password email |
| MaintenanceRequestCreated | Maintenance Service | Notification Service, Inventory Service | Trigger workflow and notifications |
| MaintenanceApproved | Maintenance Service | Notification Service | Notify requester and technician |
| MaintenanceAssigned | Maintenance Service | Notification Service, Inventory Service | Notify assigned technician |
| MaintenanceStarted | Maintenance Service | Notification Service | Inform team of work status |
| MaintenanceCompleted | Maintenance Service | Notification Service, Report Service | Update reports and notify manager |
| MaintenanceClosed | Maintenance Service | Report Service | Finalize workflow |
| DeviceCreated | Device Service | Report Service | Update device stats |
| DeviceUpdated | Device Service | Report Service | Refresh device data |
| InventoryImported | Inventory Service | Report Service | Track stock changes |
| InventoryExported | Inventory Service | Report Service | Track usage and cost |
| NotificationCreated | Notification Service | UI / Client | Push notification to frontend |

## 2. Example Payload

```json
{
  "eventId": "uuid",
  "eventName": "MaintenanceAssigned",
  "occurredAt": "2026-07-20T10:00:00.000Z",
  "data": {
    "maintenanceRequestId": "uuid",
    "technicianId": "uuid",
    "deviceId": "uuid"
  }
}
```
