// Maintenance Routes

import { Router } from 'express';
import * as maintenanceController from '../controllers/maintenance.controller';

const router = Router();

router.post('/', maintenanceController.createRequest);
router.get('/', maintenanceController.getAllRequests);
router.get('/device/:deviceId', maintenanceController.getRequestsByDeviceId);
router.get('/:id', maintenanceController.getRequestById);
router.put('/:id', maintenanceController.updateRequest);
router.post('/:id/approve', maintenanceController.approveRequest);
router.post('/:id/reject', maintenanceController.rejectRequest);
router.delete('/:id', maintenanceController.deleteRequest);

export default router;
