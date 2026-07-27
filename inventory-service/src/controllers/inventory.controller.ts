// Inventory Controller

import { Request, Response, NextFunction } from 'express';
import { InventoryService } from '../services/inventory.service';
import { SuccessResponse } from '../utils/errors';

export const createItem = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const item = await InventoryService.createItem(req.body);
        res.status(201).json(SuccessResponse(item, 'Item created', 201));
    } catch (error) {
        next(error);
    }
};

export const getAllItems = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const items = await InventoryService.getAllItems();
        res.status(200).json(SuccessResponse({ items, total: items.length }, 'Items retrieved', 200));
    } catch (error) {
        next(error);
    }
};

export const getItemById = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const item = await InventoryService.getItemById(req.params.id);
        res.status(200).json(SuccessResponse(item, 'Item retrieved', 200));
    } catch (error) {
        next(error);
    }
};

export const getLowStockItems = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const items = await InventoryService.getLowStockItems();
        res.status(200).json(SuccessResponse({ items, total: items.length }, 'Low stock items retrieved', 200));
    } catch (error) {
        next(error);
    }
};

export const updateItem = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const item = await InventoryService.updateItem(req.params.id, req.body);
        res.status(200).json(SuccessResponse(item, 'Item updated', 200));
    } catch (error) {
        next(error);
    }
};

export const deleteItem = async (req: Request, res: Response, next: NextFunction) => {
    try {
        await InventoryService.deleteItem(req.params.id);
        res.status(204).send();
    } catch (error) {
        next(error);
    }
};

/**
 * Record a manual inventory movement
 * POST /api/inventory/:id/movements
 * Body: { type: 'IN'|'OUT'|'ADJUSTMENT', quantity: number, reference?: string, notes?: string, performedBy?: string }
 */
export const recordMovement = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { type, quantity, reference, notes, performedBy } = req.body;

        if (!type || quantity === undefined) {
            res.status(400).json({
                success: false,
                message: 'Missing required fields: type and quantity',
                statusCode: 400
            });
            return;
        }

        if (!['IN', 'OUT', 'ADJUSTMENT'].includes(type)) {
            res.status(400).json({
                success: false,
                message: 'Invalid type. Must be IN, OUT, or ADJUSTMENT',
                statusCode: 400
            });
            return;
        }

        const result = await InventoryService.recordMovement(
            req.params.id,
            type,
            quantity,
            reference,
            notes,
            performedBy
        );

        res.status(201).json(SuccessResponse(result, 'Movement recorded', 201));
    } catch (error) {
        next(error);
    }
};

/**
 * Get movement history for an item
 * GET /api/inventory/:id/movements?limit=50
 */
export const getMovementHistory = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const limit = Math.min(parseInt(req.query.limit as string) || 50, 500);
        const movements = await InventoryService.getMovementHistory(req.params.id, limit);
        res.status(200).json(SuccessResponse({ movements, total: movements.length }, 'Movement history retrieved', 200));
    } catch (error) {
        next(error);
    }
};
