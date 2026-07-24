// Device Service - Business Logic

import { IDeviceCreateRequest, IDeviceUpdateRequest, IDeviceResponse } from '../models/device.model';
import { ApiError } from '../utils/errors';
import { DeviceRepository } from '../repositories/device.repository';
import { MessageBroker } from '../../../shared/message-broker/broker';

export class DeviceService {
    static async createDevice(req: IDeviceCreateRequest): Promise<IDeviceResponse> {
        if (!req.code || !req.name || !req.category) {
            throw new ApiError(400, 'BAD_REQUEST', 'Code, name, and category are required');
        }

        const device = await DeviceRepository.create({
            code: req.code,
            name: req.name,
            category: req.category,
            model: req.model,
            serialNumber: req.serialNumber,
            configuration: req.configuration,
            location: req.location,
            manager: req.manager,
            notes: req.notes,
        });

        await MessageBroker.publish({
            type: 'device.lifecycle.created',
            data: {
                deviceId: device.id,
                code: device.code,
                name: device.name,
                status: device.status,
                lifecycleStage: device.lifecycleStage || 'ACTIVE',
                changedAt: new Date().toISOString(),
                note: 'Device created',
            },
        } as any);

        return device as unknown as IDeviceResponse;
    }

    static async getAllDevices(): Promise<IDeviceResponse[]> {
        const devices = await DeviceRepository.findAll();
        return devices as unknown as IDeviceResponse[];
    }

    static async getDeviceById(id: string): Promise<IDeviceResponse> {
        const device = await DeviceRepository.findById(id);
        if (!device) throw new ApiError(404, 'NOT_FOUND', 'Device not found');
        return device as unknown as IDeviceResponse;
    }

    static async updateDevice(id: string, updates: IDeviceUpdateRequest): Promise<IDeviceResponse> {
        const existing = await DeviceRepository.findById(id);
        if (!existing) throw new ApiError(404, 'NOT_FOUND', 'Device not found');

        const normalizedUpdates = { ...updates };
        if (updates.status === 'RETIRED') {
            normalizedUpdates.retirementDate = new Date();
            normalizedUpdates.lifecycleStage = 'RETIRED';
        } else if (updates.status === 'UNDER_MAINTENANCE') {
            normalizedUpdates.lifecycleStage = 'MAINTENANCE';
        } else if (updates.status === 'NEEDS_REPAIR') {
            normalizedUpdates.lifecycleStage = 'REPAIR';
        } else {
            normalizedUpdates.lifecycleStage = 'ACTIVE';
        }

        const updated = await DeviceRepository.update(id, normalizedUpdates);

        await MessageBroker.publish({
            type: 'device.lifecycle.updated',
            data: {
                deviceId: updated.id,
                code: updated.code,
                name: updated.name,
                status: updated.status,
                lifecycleStage: updated.lifecycleStage || 'ACTIVE',
                changedAt: new Date().toISOString(),
                note: updates.notes || 'Device status updated',
            },
        } as any);

        return updated as unknown as IDeviceResponse;
    }

    static async deleteDevice(id: string): Promise<void> {
        const existing = await DeviceRepository.findById(id);
        if (!existing) throw new ApiError(404, 'NOT_FOUND', 'Device not found');
        await DeviceRepository.delete(id);
    }
}
