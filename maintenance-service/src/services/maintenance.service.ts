// Maintenance Service - Business Logic

import { IMaintenanceRequest, IMaintenanceCreateRequest, IMaintenanceUpdateRequest } from '../models/maintenance.model';
import { ApiError } from '../utils/errors';
import { MaintenanceRepository } from '../repositories/maintenance.repository';
import {
    buildMaintenanceCreatedPayload,
    buildMaintenanceUpdatedPayload,
    buildMaintenanceCompletedPayload
} from '../utils/eventPayloads';
import { RabbitMqPublisher } from '../utils/rabbitmq';
import { MaintenanceStatus } from '../../../shared/types/index';

export class MaintenanceService {
    static async createRequest(req: IMaintenanceCreateRequest, userId: string): Promise<IMaintenanceRequest> {
        if (!req.deviceId || !req.requestType || !req.description) {
            throw new ApiError(400, 'BAD_REQUEST', 'Missing required fields');
        }

        const created = await MaintenanceRepository.create({ ...req, reportedBy: userId });
        await RabbitMqPublisher.publish(buildMaintenanceCreatedPayload({
            requestId: (created as any).id,
            deviceId: (created as any).deviceId,
            reportedBy: userId,
            status: (created as any).status,
            partsRequired: (created as any).partsRequired
        }));

        return created as unknown as IMaintenanceRequest;
    }

    static async getAllRequests(deviceId?: string): Promise<IMaintenanceRequest[]> {
        const list = await MaintenanceRepository.findAll(deviceId);
        return list as unknown as IMaintenanceRequest[];
    }

    static async getRequestsByDeviceId(deviceId: string): Promise<IMaintenanceRequest[]> {
        const list = await MaintenanceRepository.findByDeviceId(deviceId);
        return list as unknown as IMaintenanceRequest[];
    }

    static async getRequestById(id: string): Promise<IMaintenanceRequest> {
        const request = await MaintenanceRepository.findById(id);
        if (!request) throw new ApiError(404, 'NOT_FOUND', 'Request not found');
        return request as unknown as IMaintenanceRequest;
    }

    static async updateRequest(id: string, updates: IMaintenanceUpdateRequest): Promise<IMaintenanceRequest> {
        const existing = await MaintenanceRepository.findById(id);
        if (!existing) throw new ApiError(404, 'NOT_FOUND', 'Request not found');
        const updated = await MaintenanceRepository.update(id, updates);
        const updatedRequest = updated as any;

        if (updatedRequest.status === MaintenanceStatus.COMPLETED) {
            await RabbitMqPublisher.publish(buildMaintenanceCompletedPayload({
                requestId: updatedRequest.id,
                deviceId: updatedRequest.deviceId,
                reportedBy: updatedRequest.reportedBy,
                status: updatedRequest.status,
                partsRequired: updatedRequest.partsRequired
            }));
        } else {
            await RabbitMqPublisher.publish(buildMaintenanceUpdatedPayload({
                requestId: updatedRequest.id,
                deviceId: updatedRequest.deviceId,
                reportedBy: updatedRequest.reportedBy,
                status: updatedRequest.status,
                partsRequired: updatedRequest.partsRequired
            }));
        }

        return updated as unknown as IMaintenanceRequest;
    }

    static async approveRequest(id: string, approvedBy: string): Promise<IMaintenanceRequest> {
        const existing = await MaintenanceRepository.findById(id);
        if (!existing) throw new ApiError(404, 'NOT_FOUND', 'Request not found');
        if ((existing as any).status !== 'PENDING') throw new ApiError(400, 'BAD_REQUEST', 'Request is not pending');
        const updated = await MaintenanceRepository.update(id, { status: MaintenanceStatus.APPROVED } as any);

        await RabbitMqPublisher.publish(buildMaintenanceUpdatedPayload({
            requestId: id,
            deviceId: (updated as any).deviceId,
            reportedBy: (updated as any).reportedBy || approvedBy,
            status: MaintenanceStatus.APPROVED,
            partsRequired: (updated as any).partsRequired
        }));

        return updated as unknown as IMaintenanceRequest;
    }

    static async rejectRequest(id: string, reason: string): Promise<IMaintenanceRequest> {
        const existing = await MaintenanceRepository.findById(id);
        if (!existing) throw new ApiError(404, 'NOT_FOUND', 'Request not found');
        const updated = await MaintenanceRepository.update(id, { status: MaintenanceStatus.REJECTED, notes: reason } as any);

        await RabbitMqPublisher.publish(buildMaintenanceUpdatedPayload({
            requestId: id,
            deviceId: (updated as any).deviceId,
            reportedBy: (updated as any).reportedBy || 'system',
            status: MaintenanceStatus.REJECTED,
            partsRequired: (updated as any).partsRequired
        }));

        return updated as unknown as IMaintenanceRequest;
    }

    static async deleteRequest(id: string): Promise<void> {
        const existing = await MaintenanceRepository.findById(id);
        if (!existing) throw new ApiError(404, 'NOT_FOUND', 'Request not found');
        await MaintenanceRepository.delete(id);
    }
}
