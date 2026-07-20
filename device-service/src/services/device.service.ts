// Device Service - Business Logic

import { IDevice, IDeviceCreateRequest, IDeviceUpdateRequest, IDeviceResponse } from '../models/device.model';
import { ApiError } from '../utils/errors';

// In-memory storage
const devices = new Map<string, IDevice>();

const generateId = (): string => `device_${Date.now()}`;

export class DeviceService {
    static createDevice(req: IDeviceCreateRequest): IDeviceResponse {
        if (!req.code || !req.name || !req.category) {
            throw new ApiError(400, 'BAD_REQUEST', 'Code, name, and category are required');
        }

        const device: IDevice = {
            id: generateId(),
            code: req.code,
            name: req.name,
            category: req.category,
            model: req.model,
            serialNumber: req.serialNumber,
            configuration: req.configuration,
            status: 'IN_USE',
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        devices.set(device.id, device);
        return device;
    }

    static getAllDevices(): IDeviceResponse[] {
        return Array.from(devices.values());
    }

    static getDeviceById(id: string): IDeviceResponse {
        const device = devices.get(id);
        if (!device) {
            throw new ApiError(404, 'NOT_FOUND', 'Device not found');
        }
        return device;
    }

    static updateDevice(id: string, updates: IDeviceUpdateRequest): IDeviceResponse {
        const device = devices.get(id);
        if (!device) {
            throw new ApiError(404, 'NOT_FOUND', 'Device not found');
        }

        if (updates.name) device.name = updates.name;
        if (updates.status) device.status = updates.status as any;
        if (updates.location) device.location = updates.location;
        if (updates.manager) device.manager = updates.manager;
        if (updates.notes) device.notes = updates.notes;

        device.updatedAt = new Date();
        devices.set(id, device);
        return device;
    }

    static deleteDevice(id: string): void {
        const device = devices.get(id);
        if (!device) {
            throw new ApiError(404, 'NOT_FOUND', 'Device not found');
        }
        devices.delete(id);
    }
}
