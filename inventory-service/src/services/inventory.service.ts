// Inventory Service - Business Logic

import { IInventoryItem, IInventoryCreateRequest, IInventoryUpdateRequest } from '../models/inventory.model';
import { ApiError } from '../utils/errors';
import { InventoryRepository } from '../repositories/inventory.repository';

export class InventoryService {
    static async createItem(req: IInventoryCreateRequest): Promise<IInventoryItem> {
        if (!req.code || !req.name || !req.category || req.quantity === undefined) {
            throw new ApiError(400, 'BAD_REQUEST', 'Missing required fields');
        }

        const created = await InventoryRepository.create(req);
        return created as unknown as IInventoryItem;
    }

    static async getAllItems(): Promise<IInventoryItem[]> {
        const list = await InventoryRepository.findAll();
        return list as unknown as IInventoryItem[];
    }

    static async getItemById(id: string): Promise<IInventoryItem> {
        const item = await InventoryRepository.findById(id);
        if (!item) throw new ApiError(404, 'NOT_FOUND', 'Item not found');
        return item as unknown as IInventoryItem;
    }

    static async getLowStockItems(): Promise<IInventoryItem[]> {
        const list = await InventoryRepository.findLowStock();
        return list as unknown as IInventoryItem[];
    }

    static async updateItem(id: string, updates: IInventoryUpdateRequest): Promise<IInventoryItem> {
        const existing = await InventoryRepository.findById(id);
        if (!existing) throw new ApiError(404, 'NOT_FOUND', 'Item not found');
        const updated = await InventoryRepository.update(id, updates);
        return updated as unknown as IInventoryItem;
    }

    static async deleteItem(id: string): Promise<void> {
        const existing = await InventoryRepository.findById(id);
        if (!existing) throw new ApiError(404, 'NOT_FOUND', 'Item not found');
        await InventoryRepository.delete(id);
    }

    /**
     * Record a manual inventory movement (in/out/adjustment)
     */
    static async recordMovement(
        itemId: string,
        type: 'IN' | 'OUT' | 'ADJUSTMENT',
        quantity: number,
        reference?: string,
        notes?: string,
        performedBy?: string
    ): Promise<any> {
        const existing = await InventoryRepository.findById(itemId);
        if (!existing) throw new ApiError(404, 'NOT_FOUND', 'Item not found');

        const result = await InventoryRepository.recordMovement(itemId, type, quantity, reference, notes, performedBy);
        if (!result) {
            throw new ApiError(400, 'BAD_REQUEST', 'Failed to record movement - invalid operation');
        }

        return result;
    }

    /**
     * Get movement history for an item
     */
    static async getMovementHistory(itemId: string, limit = 50): Promise<any[]> {
        const existing = await InventoryRepository.findById(itemId);
        if (!existing) throw new ApiError(404, 'NOT_FOUND', 'Item not found');

        return InventoryRepository.getMovementHistory(itemId, limit);
    }
}
