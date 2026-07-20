// Inventory Service - Business Logic

import { IInventoryItem, IInventoryCreateRequest, IInventoryUpdateRequest } from '../models/inventory.model';
import { ApiError } from '../utils/errors';

const items = new Map<string, IInventoryItem>();
const generateId = (): string => `inv_${Date.now()}`;

export class InventoryService {
    static createItem(req: IInventoryCreateRequest): IInventoryItem {
        if (!req.code || !req.name || !req.category || req.quantity === undefined) {
            throw new ApiError(400, 'BAD_REQUEST', 'Missing required fields');
        }

        const item: IInventoryItem = {
            id: generateId(),
            code: req.code,
            name: req.name,
            category: req.category,
            quantity: req.quantity,
            minThreshold: req.minThreshold,
            maxThreshold: req.maxThreshold,
            unit: req.unit || 'PIECE',
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        items.set(item.id, item);
        return item;
    }

    static getAllItems(): IInventoryItem[] {
        return Array.from(items.values());
    }

    static getItemById(id: string): IInventoryItem {
        const item = items.get(id);
        if (!item) throw new ApiError(404, 'NOT_FOUND', 'Item not found');
        return item;
    }

    static getLowStockItems(): IInventoryItem[] {
        return Array.from(items.values()).filter(item => item.quantity <= item.minThreshold);
    }

    static updateItem(id: string, updates: IInventoryUpdateRequest): IInventoryItem {
        const item = items.get(id);
        if (!item) throw new ApiError(404, 'NOT_FOUND', 'Item not found');

        if (updates.quantity !== undefined) item.quantity = updates.quantity;
        if (updates.minThreshold !== undefined) item.minThreshold = updates.minThreshold;
        if (updates.maxThreshold !== undefined) item.maxThreshold = updates.maxThreshold;
        if (updates.price !== undefined) item.price = updates.price;
        if (updates.location !== undefined) item.location = updates.location;

        item.updatedAt = new Date();
        items.set(id, item);
        return item;
    }

    static deleteItem(id: string): void {
        const item = items.get(id);
        if (!item) throw new ApiError(404, 'NOT_FOUND', 'Item not found');
        items.delete(id);
    }
}
