import prisma from '../db/prisma';
import { IMaintenanceCreateRequest, IMaintenanceUpdateRequest } from '../models/maintenance.model';

export const MaintenanceRepository = {
    async create(data: IMaintenanceCreateRequest & { reportedBy: string }) {
        return prisma.maintenanceRequest.create({
            data: {
                deviceId: data.deviceId,
                reportedBy: data.reportedBy,
                requestType: data.requestType,
                description: data.description,
                priority: data.priority || 'MEDIUM',
                status: 'PENDING',
                estimatedCompletionDate: data.estimatedCompletionDate
            }
        });
    },

    async findAll() {
        return prisma.maintenanceRequest.findMany({ orderBy: { createdAt: 'asc' } });
    },

    async findById(id: string) {
        return prisma.maintenanceRequest.findUnique({ where: { id } });
    },

    async update(id: string, updates: IMaintenanceUpdateRequest) {
        return prisma.maintenanceRequest.update({ where: { id }, data: updates as any });
    },

    async delete(id: string) {
        return prisma.maintenanceRequest.delete({ where: { id } });
    }
};
