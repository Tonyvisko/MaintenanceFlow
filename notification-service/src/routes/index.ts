// Notification Routes

import { Router } from 'express';
import * as notificationController from '../controllers/notification.controller';
import { receiveMaintenanceEvent } from '../controllers/event.controller';

const router = Router();

router.get('/', notificationController.getUserNotifications);
router.post('/:id/read', notificationController.markAsRead);
router.post('/read-all/mark', notificationController.markAllAsRead);
router.delete('/:id', notificationController.deleteNotification);
router.post('/send', notificationController.sendNotification);
router.post('/events/maintenance-updated', receiveMaintenanceEvent);

export default router;
