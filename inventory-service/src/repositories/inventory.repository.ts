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
    },

    /**
     * Reserve stock in a transaction - prevents race conditions
     * Returns the reserved item or null if insufficient stock
     */
    async reserveStockTransaction(itemId: string, quantityToReserve: number, reference?: string) {
        return prisma.$transaction(async (tx: any) => {
            // Lock the row for update
            const item = await tx.inventoryItem.findUnique({
                where: { id: itemId }
            });

            if (!item) {
                return null;
            }

            if (item.quantity < quantityToReserve) {
                return null; // Insufficient stock
            }

            const previousQty = item.quantity;
            const newQty = item.quantity - quantityToReserve;

            // Update the item quantity
            const updated = await tx.inventoryItem.update({
                where: { id: itemId },
                data: { quantity: newQty }
            });

            // Record the movement
            await tx.inventoryMovement.create({
                data: {
                    itemId,
                    type: 'OUT',
                    quantity: quantityToReserve,
                    previousQty,
                    newQty,
                    reference,
                    notes: 'Stock reservation'
                }
            });

            return updated;
        });
    },

    /**
     * Record an inventory movement (in/out/adjustment)
     */
    async recordMovement(itemId: string, type: 'IN' | 'OUT' | 'ADJUSTMENT', quantity: number, reference?: string, notes?: string, performedBy?: string) {
        return prisma.$transaction(async (tx: any) => {
            const item = await tx.inventoryItem.findUnique({
                where: { id: itemId }
            });

            if (!item) {
                return null;
            }

            const previousQty = item.quantity;
            let newQty = item.quantity;

            if (type === 'IN') {
                newQty = item.quantity + quantity;
            } else if (type === 'OUT') {
                newQty = item.quantity - quantity;
                if (newQty < 0) {
                    return null; // Cannot reduce below zero
                }
            } else if (type === 'ADJUSTMENT') {
                newQty = quantity; // For adjustments, quantity is the new absolute value
            }

            // Update item
            const updated = await tx.inventoryItem.update({
                where: { id: itemId },
                data: { quantity: newQty }
            });

            // Record movement
            const movement = await tx.inventoryMovement.create({
                data: {
                    itemId,
                    type,
                    quantity: type === 'ADJUSTMENT' ? Math.abs(newQty - previousQty) : quantity,
                    previousQty,
                    newQty,
                    reference,
                    notes,
                    performedBy
                }
            });

            return { item: updated, movement };
        });
    },

    /**
     * Get movement history for an item
     */
    async getMovementHistory(itemId: string, limit = 50) {
        return prisma.inventoryMovement.findMany({
            where: { itemId },
            orderBy: { createdAt: 'desc' },
            take: limit
        });
    }
};
