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
