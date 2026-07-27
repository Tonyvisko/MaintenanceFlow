import prisma from '../db/prisma';

export const ReportRepository = {
    async getAllDevices() {
        return prisma.device.findMany({ orderBy: { createdAt: 'asc' } });
    },

    async getAllMaintenanceRequests() {
        return prisma.maintenanceRequest.findMany({ orderBy: { createdAt: 'asc' } });
    },

    async getAllInventoryItems() {
        return prisma.inventoryItem.findMany({ orderBy: { createdAt: 'asc' } });
    },

    async createReportEvent(eventType: string, source: string | null, payload: any) {
        return prisma.reportEvent.create({
            data: {
                eventType,
                source,
                payload,
            },
        });
    },

    async getReportEventsByType(eventType: string) {
        return prisma.reportEvent.findMany({
            where: { eventType },
            orderBy: { createdAt: 'asc' },
        });
    }
};
