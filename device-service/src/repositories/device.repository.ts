import prisma from '../db/prisma';
import { IDeviceCreateRequest, IDeviceUpdateRequest } from '../models/device.model';

export const DeviceRepository = {
    async create(data: IDeviceCreateRequest) {
        return prisma.device.create({
            data: {
                code: data.code,
                name: data.name,
                category: data.category,
                model: data.model,
                serialNumber: data.serialNumber,
                configuration: data.configuration,
                location: data.location,
                manager: data.manager,
                notes: data.notes,
                status: 'IN_USE',
                lifecycleStage: 'ACTIVE',
            }
        });
    },

    async findAll() {
        return prisma.device.findMany({ orderBy: { createdAt: 'asc' } });
    },

    async findById(id: string) {
        return prisma.device.findUnique({ where: { id } });
    },

    async update(id: string, updates: IDeviceUpdateRequest) {
        return prisma.device.update({ where: { id }, data: updates as any });
    },

    async delete(id: string) {
        return prisma.device.delete({ where: { id } });
    }
};
