// Inventory Routes

import { Router } from 'express';
import * as inventoryController from '../controllers/inventory.controller';

const router = Router();

router.post('/', inventoryController.createItem);
router.get('/', inventoryController.getAllItems);
router.get('/low-stock/list', inventoryController.getLowStockItems);
router.post('/:id/movements', inventoryController.recordMovement);
router.get('/:id/movements', inventoryController.getMovementHistory);
router.get('/:id', inventoryController.getItemById);
router.put('/:id', inventoryController.updateItem);
router.delete('/:id', inventoryController.deleteItem);

export default router;
