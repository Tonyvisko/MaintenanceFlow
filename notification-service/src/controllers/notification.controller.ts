// Notification Controller

import { Request, Response, NextFunction } from 'express';
import { NotificationService } from '../services/notification.service';
import { SuccessResponse, ApiError } from '../utils/errors';

declare global {
    namespace Express {
        interface Request {
            user?: any;
        }
    }
}

export const getUserNotifications = async (req: Request, res: Response, next: NextFunction) => {
    try {
        if (!req.user) throw new ApiError(401, 'UNAUTHORIZED', 'Not authenticated');
        const result = await NotificationService.getUserNotifications(req.user.id);
        res.status(200).json(SuccessResponse(
            { ...result, total: result.notifications.length },
            'Notifications retrieved',
            200
        ));
    } catch (error) {
        next(error);
    }
};

export const getUnreadNotifications = async (req: Request, res: Response, next: NextFunction) => {
    try {
        if (!req.user) throw new ApiError(401, 'UNAUTHORIZED', 'Not authenticated');
        const result = await NotificationService.getUserNotifications(req.user.id);
        const unreadList = result.notifications.filter((n: any) => !n.isRead);
        res.status(200).json(SuccessResponse({ notifications: unreadList, unread: unreadList.length }, 'Unread notifications retrieved', 200));
    } catch (error) {
        next(error);
    }
};

export const markAsRead = async (req: Request, res: Response, next: NextFunction) => {
    try {
        if (!req.user) throw new ApiError(401, 'UNAUTHORIZED', 'Not authenticated');
        const notification = await NotificationService.markAsRead(req.user.id, req.params.id);
        res.status(200).json(SuccessResponse(notification, 'Notification marked as read', 200));
    } catch (error) {
        next(error);
    }
};

export const markAllAsRead = async (req: Request, res: Response, next: NextFunction) => {
    try {
        if (!req.user) throw new ApiError(401, 'UNAUTHORIZED', 'Not authenticated');
        const count = await NotificationService.markAllAsRead(req.user.id);
        res.status(200).json(SuccessResponse({ count }, 'All notifications marked as read', 200));
    } catch (error) {
        next(error);
    }
};

export const deleteNotification = async (req: Request, res: Response, next: NextFunction) => {
    try {
        if (!req.user) throw new ApiError(401, 'UNAUTHORIZED', 'Not authenticated');
        await NotificationService.deleteNotification(req.user.id, req.params.id);
        res.status(204).send();
    } catch (error) {
        next(error);
    }
};

export const sendNotification = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const notification = await NotificationService.createNotification(req.body);
        res.status(201).json(SuccessResponse(notification, 'Notification sent', 201));
    } catch (error) {
        next(error);
    }
};
