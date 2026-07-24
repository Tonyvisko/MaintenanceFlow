import prisma from '../db/prisma';

export const ReportRepository = {
    async getAllDevices() {
        return prisma.device.findMany();
    },

    async getAllMaintenanceRequests() {
        return prisma.maintenanceRequest.findMany();
    },

    async getAllInventoryItems() {
        return prisma.inventoryItem.findMany();
    }
};
