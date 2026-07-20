// Maintenance Service - Business Logic

import { IMaintenanceRequest, IMaintenanceCreateRequest, IMaintenanceUpdateRequest } from '../models/maintenance.model';
import { ApiError } from '../utils/errors';

const requests = new Map<string, IMaintenanceRequest>();
const generateId = (): string => `maint_${Date.now()}`;

export class MaintenanceService {
    static createRequest(req: IMaintenanceCreateRequest, userId: string): IMaintenanceRequest {
        if (!req.deviceId || !req.requestType || !req.description) {
            throw new ApiError(400, 'BAD_REQUEST', 'Missing required fields');
        }

        const request: IMaintenanceRequest = {
            id: generateId(),
            deviceId: req.deviceId,
            reportedBy: userId,
            requestType: req.requestType,
            description: req.description,
            priority: req.priority || 'MEDIUM',
            status: 'PENDING',
            estimatedCompletionDate: req.estimatedCompletionDate,
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        requests.set(request.id, request);
        return request;
    }

    static getAllRequests(): IMaintenanceRequest[] {
        return Array.from(requests.values());
    }

    static getRequestById(id: string): IMaintenanceRequest {
        const request = requests.get(id);
        if (!request) throw new ApiError(404, 'NOT_FOUND', 'Request not found');
        return request;
    }

    static updateRequest(id: string, updates: IMaintenanceUpdateRequest): IMaintenanceRequest {
        const request = requests.get(id);
        if (!request) throw new ApiError(404, 'NOT_FOUND', 'Request not found');

        if (updates.status) request.status = updates.status;
        if (updates.assignedTo) request.assignedTo = updates.assignedTo;
        if (updates.notes) request.notes = updates.notes;
        if (updates.completionDate) request.completionDate = updates.completionDate;

        request.updatedAt = new Date();
        requests.set(id, request);
        return request;
    }

    static approveRequest(id: string, approvedBy: string): IMaintenanceRequest {
        const request = requests.get(id);
        if (!request) throw new ApiError(404, 'NOT_FOUND', 'Request not found');
        if (request.status !== 'PENDING') throw new ApiError(400, 'BAD_REQUEST', 'Request is not pending');

        request.status = 'APPROVED';
        request.updatedAt = new Date();
        requests.set(id, request);
        return request;
    }

    static rejectRequest(id: string, reason: string): IMaintenanceRequest {
        const request = requests.get(id);
        if (!request) throw new ApiError(404, 'NOT_FOUND', 'Request not found');

        request.status = 'REJECTED';
        request.notes = reason;
        request.updatedAt = new Date();
        requests.set(id, request);
        return request;
    }

    static deleteRequest(id: string): void {
        const request = requests.get(id);
        if (!request) throw new ApiError(404, 'NOT_FOUND', 'Request not found');
        requests.delete(id);
    }
}
