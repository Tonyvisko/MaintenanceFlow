import { MaintenanceStatus, NotificationType } from '../types/index';

export interface MaintenanceRequestEventData {
    requestId: string;
    deviceId: string;
    reportedBy: string;
    status: MaintenanceStatus;
    updatedAt: string;
    partsRequired?: string[];
}

export interface MaintenanceRequestCreatedEvent {
    type: 'maintenance.request.created';
    data: MaintenanceRequestEventData;
}

export interface MaintenanceRequestUpdatedEvent {
    type: 'maintenance.request.updated';
    data: MaintenanceRequestEventData;
}

export interface MaintenanceRequestCompletedEvent {
    type: 'maintenance.request.completed';
    data: MaintenanceRequestEventData;
}

export interface DeviceLifecycleEventData {
    deviceId: string;
    code: string;
    name: string;
    status: string;
    lifecycleStage: string;
    changedAt: string;
    note?: string;
}

export interface DeviceLifecycleCreatedEvent {
    type: 'device.lifecycle.created';
    data: DeviceLifecycleEventData;
}

export interface DeviceLifecycleUpdatedEvent {
    type: 'device.lifecycle.updated';
    data: DeviceLifecycleEventData;
}

export interface InventoryStockReserveEvent {
    type: 'inventory.stock.reserve';
    data: {
        requestId: string;
        deviceId: string;
        partsRequired: string[];
        requestedBy: string;
        requestedAt: string;
    };
}

export interface InventoryStockReservedEvent {
    type: 'inventory.stock.reserved';
    data: {
        requestId: string;
        deviceId: string;
        reservedAt: string;
        reservedItems: Array<{ itemId: string; quantity: number }>;
    };
}

export interface InventoryStockFailedEvent {
    type: 'inventory.stock.failed';
    data: {
        requestId: string;
        deviceId: string;
        reason: string;
    };
}

export interface InventoryLowStockAlertEvent {
    type: 'inventory.low.stock.alert';
    data: {
        itemId: string;
        itemCode: string;
        itemName: string;
        currentQuantity: number;
        minThreshold: number;
        alertedAt: string;
    };
}

export interface UserCreatedEvent {
    type: 'user.created';
    data: {
        userId: string;
        email: string;
        fullName: string;
        role: string;
        status: string;
        password: string;
        department?: string;
        createdAt: string;
    };
}

export type DeviceEvent =
    | DeviceLifecycleCreatedEvent
    | DeviceLifecycleUpdatedEvent;

export type MaintenanceEvent =
    | MaintenanceRequestCreatedEvent
    | MaintenanceRequestUpdatedEvent
    | MaintenanceRequestCompletedEvent;

export type InventoryEvent =
    | InventoryStockReserveEvent
    | InventoryStockReservedEvent
    | InventoryStockFailedEvent
    | InventoryLowStockAlertEvent;

export type UserEvent = UserCreatedEvent;

export type AppEvent = DeviceEvent | MaintenanceEvent | InventoryEvent | UserEvent;
