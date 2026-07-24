import { Request, Response, NextFunction } from 'express';
import { NotificationService } from '../services/notification.service';
import { SuccessResponse } from '../utils/errors';

export const receiveMaintenanceEvent = async (req: Request, res: Response, next: NextFunction) => {
    try {
        await NotificationService.consumeMaintenanceEvent(req.body);
        res.status(202).json(SuccessResponse({ accepted: true }, 'Event accepted', 202));
    } catch (error) {
        next(error);
    }
};
