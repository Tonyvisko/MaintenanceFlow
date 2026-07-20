// Report Routes

import { Router } from 'express';
import * as reportController from '../controllers/report.controller';

const router = Router();

router.get('/devices', reportController.getDeviceStatusReport);
router.get('/maintenance', reportController.getMaintenanceReport);
router.get('/inventory', reportController.getInventoryReport);
router.get('/cost', reportController.getCostReport);
router.post('/export', reportController.exportReport);

export default router;
