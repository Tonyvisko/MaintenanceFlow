// Inventory Routes

import { Router } from 'express';
import * as inventoryController from '../controllers/inventory.controller';

const router = Router();

router.post('/', inventoryController.createItem);
router.get('/', inventoryController.getAllItems);
router.get('/low-stock/list', inventoryController.getLowStockItems);
router.get('/:id', inventoryController.getItemById);
router.put('/:id', inventoryController.updateItem);
router.delete('/:id', inventoryController.deleteItem);

export default router;
