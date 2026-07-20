// Notification Service - Business Logic

import { INotification, INotificationCreateRequest } from '../models/notification.model';
import { ApiError } from '../utils/errors';

const userNotifications = new Map<string, INotification[]>();
const generateId = (): string => `notif_${Date.now()}`;

export class NotificationService {
    static createNotification(req: INotificationCreateRequest): INotification {
        if (!req.userId || !req.type || !req.title || !req.message) {
            throw new ApiError(400, 'BAD_REQUEST', 'Missing required fields');
        }

        const notification: INotification = {
            id: generateId(),
            userId: req.userId,
            type: req.type,
            title: req.title,
            message: req.message,
            relatedId: req.relatedId,
            isRead: false,
            createdAt: new Date(),
        };

        if (!userNotifications.has(req.userId)) {
            userNotifications.set(req.userId, []);
        }
        userNotifications.get(req.userId)!.push(notification);
        return notification;
    }

    static getUserNotifications(userId: string): { notifications: INotification[]; unread: number } {
        const notifications = userNotifications.get(userId) || [];
        const unread = notifications.filter(n => !n.isRead).length;
        return { notifications, unread };
    }

    static markAsRead(userId: string, notificationId: string): INotification {
        const notifications = userNotifications.get(userId) || [];
        const notification = notifications.find(n => n.id === notificationId);
        if (!notification) {
            throw new ApiError(404, 'NOT_FOUND', 'Notification not found');
        }
        notification.isRead = true;
        notification.readAt = new Date();
        return notification;
    }

    static markAllAsRead(userId: string): number {
        const notifications = userNotifications.get(userId) || [];
        let count = 0;
        notifications.forEach(n => {
            if (!n.isRead) {
                n.isRead = true;
                n.readAt = new Date();
                count++;
            }
        });
        return count;
    }

    static deleteNotification(userId: string, notificationId: string): void {
        const notifications = userNotifications.get(userId) || [];
        const index = notifications.findIndex(n => n.id === notificationId);
        if (index === -1) {
            throw new ApiError(404, 'NOT_FOUND', 'Notification not found');
        }
        notifications.splice(index, 1);
    }
}
