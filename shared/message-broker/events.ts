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

export type MaintenanceEvent =
    | MaintenanceRequestCreatedEvent
    | MaintenanceRequestUpdatedEvent
    | MaintenanceRequestCompletedEvent;

export type InventoryEvent =
    | InventoryStockReserveEvent
    | InventoryStockReservedEvent
    | InventoryStockFailedEvent;

export type AppEvent = MaintenanceEvent | InventoryEvent;
