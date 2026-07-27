import { MaintenanceRequestCreatedEvent, MaintenanceRequestUpdatedEvent, MaintenanceRequestCompletedEvent } from '../../../shared/message-broker/events';
import { MaintenanceStatus } from '../../../shared/types/index';

export const buildMaintenanceCreatedPayload = (input: {
    requestId: string;
    deviceId: string;
    reportedBy: string;
    status: MaintenanceStatus;
    partsRequired?: string[];
}): MaintenanceRequestCreatedEvent => ({
    type: 'maintenance.request.created',
    data: {
        requestId: input.requestId,
        deviceId: input.deviceId,
        reportedBy: input.reportedBy,
        status: input.status,
        updatedAt: new Date().toISOString(),
        partsRequired: input.partsRequired
    }
});

export const buildMaintenanceUpdatedPayload = (input: {
    requestId: string;
    deviceId: string;
    reportedBy: string;
    status: MaintenanceStatus;
    partsRequired?: string[];
}): MaintenanceRequestUpdatedEvent => ({
    type: 'maintenance.request.updated',
    data: {
        requestId: input.requestId,
        deviceId: input.deviceId,
        reportedBy: input.reportedBy,
        status: input.status,
        updatedAt: new Date().toISOString(),
        partsRequired: input.partsRequired
    }
});

export const buildMaintenanceCompletedPayload = (input: {
    requestId: string;
    deviceId: string;
    reportedBy: string;
    status: MaintenanceStatus;
    partsRequired?: string[];
}): MaintenanceRequestCompletedEvent => ({
    type: 'maintenance.request.completed',
    data: {
        requestId: input.requestId,
        deviceId: input.deviceId,
        reportedBy: input.reportedBy,
        status: input.status,
        updatedAt: new Date().toISOString(),
        partsRequired: input.partsRequired
    }
});

export const buildMaintenanceEventPayload = buildMaintenanceUpdatedPayload;
