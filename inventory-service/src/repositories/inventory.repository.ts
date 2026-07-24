import prisma from '../db/prisma';
import { IInventoryCreateRequest, IInventoryUpdateRequest } from '../models/inventory.model';

export const InventoryRepository = {
    async create(data: IInventoryCreateRequest) {
        return prisma.inventoryItem.create({
            data: {
                code: data.code,
                name: data.name,
                category: data.category,
                quantity: data.quantity,
                minThreshold: data.minThreshold,
                maxThreshold: data.maxThreshold,
                unit: data.unit || 'PIECE'
            }
        });
    },

    async findAll() {
        return prisma.inventoryItem.findMany({ orderBy: { createdAt: 'asc' } });
    },

    async findById(id: string) {
        return prisma.inventoryItem.findUnique({ where: { id } });
    },

    async findByCode(code: string) {
        return prisma.inventoryItem.findUnique({ where: { code } });
    },

    async findLowStock() {
        const all: any[] = await prisma.inventoryItem.findMany();
        return all.filter((item: any) => item.quantity <= (item.minThreshold ?? 0));
    },

    async update(id: string, updates: IInventoryUpdateRequest) {
        return prisma.inventoryItem.update({ where: { id }, data: updates as any });
    },

    async delete(id: string) {
        return prisma.inventoryItem.delete({ where: { id } });
    }
};
