export interface MaintenanceEventPayload {
    type: 'maintenance.request.created' | 'maintenance.request.updated' | 'maintenance.request.completed';
    data: {
        requestId: string;
        deviceId: string;
        reportedBy: string;
        status: string;
        updatedAt: string;
        partsRequired?: string[];
    };
}

export const buildMaintenanceCreatedPayload = (input: {
    requestId: string;
    deviceId: string;
    reportedBy: string;
    status: string;
    partsRequired?: string[];
}): MaintenanceEventPayload => ({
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
    status: string;
    partsRequired?: string[];
}): MaintenanceEventPayload => ({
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
    status: string;
    partsRequired?: string[];
}): MaintenanceEventPayload => ({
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
