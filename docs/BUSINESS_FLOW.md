# Business Flow - Maintenance Management System

## 1. User & Account Lifecycle

1. Admin creates user account.
2. System generates activation token.
3. Notification Service sends activation email.
4. User clicks activation link.
5. User sets password for the first time.
6. Account becomes ACTIVE.
7. User can login.

## 2. Maintenance Workflow

1. User creates maintenance request.
2. Manager reviews request.
3. If rejected, request is returned to requester.
4. If approved, request moves to ASSIGNED.
5. Manager assigns technician.
6. Technician starts repair.
7. Technician completes repair and submits result.
8. Manager approves completion.
9. Request is closed.

### Status Flow

```text
PENDING_REVIEW -> APPROVED -> ASSIGNED -> IN_PROGRESS -> COMPLETED -> CLOSED
PENDING_REVIEW -> REJECTED
COMPLETED -> PENDING_APPROVAL -> CLOSED
```

## 3. Device Lifecycle

1. Admin or Manager creates device.
2. Device is assigned to a department and location.
3. Device may enter maintenance state.
4. Each maintenance request is logged under the device.
5. Maintenance history and repair history are retained.

## 4. Inventory Workflow

1. Manager or Admin imports new stock.
2. Inventory item quantity increases.
3. During maintenance, item is exported.
4. Stock transaction is recorded.
5. Low-stock alerts can be generated.

## 5. Notification Workflow

1. System event occurs such as user created or ticket assigned.
2. Notification Service creates in-app notification.
3. If email is required, email template is sent.
4. Recipient can mark notification as read.

## 6. Reporting Workflow

1. Report Service aggregates device, maintenance, inventory, and user data.
2. Dashboard and statistic reports are generated.
3. Exportable report files can be downloaded.
