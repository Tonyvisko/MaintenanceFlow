// Notification Service - Business Logic

import { INotification, INotificationCreateRequest } from '../models/notification.model';
import { ApiError } from '../utils/errors';
import { NotificationRepository } from '../repositories/notification.repository';
import { EventConsumerService } from './eventConsumer.service';
import { AppEvent, MaintenanceRequestCreatedEvent, MaintenanceRequestUpdatedEvent, MaintenanceRequestCompletedEvent, UserCreatedEvent } from '../../../shared/message-broker/events';

export class NotificationService {
    static async createNotification(req: INotificationCreateRequest): Promise<INotification> {
        if (!req.userId || !req.type || !req.title || !req.message) {
            throw new ApiError(400, 'BAD_REQUEST', 'Missing required fields');
        }
        const created = await NotificationRepository.create(req);
        return created as unknown as INotification;
    }

    static async getUserNotifications(userId: string): Promise<{ notifications: INotification[]; unread: number }> {
        const notifications = await NotificationRepository.findByUser(userId);
        const unread = (notifications as any[]).filter((n: any) => !n.isRead).length;
        return { notifications: notifications as unknown as INotification[], unread };
    }

    static async markAsRead(userId: string, notificationId: string): Promise<INotification> {
        const updated = await NotificationRepository.markAsRead(notificationId);
        return updated as unknown as INotification;
    }

    static async markAllAsRead(userId: string): Promise<number> {
        const count = await NotificationRepository.markAllAsRead(userId);
        return count;
    }

    static async deleteNotification(userId: string, notificationId: string): Promise<void> {
        await NotificationRepository.delete(notificationId);
    }

    static async consumeMaintenanceEvent(event: AppEvent): Promise<void> {
        console.log('[NotificationService] consumeMaintenanceEvent:', event.type);
        // Only act as a consumer -- do not publish events
        if (event.type === 'maintenance.request.created') {
            await EventConsumerService.handleMaintenanceCreated(event as MaintenanceRequestCreatedEvent);
            console.log('[NotificationService] handled maintenance.request.created');
            return;
        }

        if (event.type === 'maintenance.request.updated') {
            await EventConsumerService.handleMaintenanceUpdated(event as MaintenanceRequestUpdatedEvent);
            console.log('[NotificationService] handled maintenance.request.updated');
            return;
        }

        if (event.type === 'maintenance.request.completed') {
            await EventConsumerService.handleMaintenanceCompleted(event as MaintenanceRequestCompletedEvent);
            console.log('[NotificationService] handled maintenance.request.completed');
            return;
        }

        if (event.type === 'user.created') {
            await EventConsumerService.handleUserCreated(event as UserCreatedEvent);
            console.log('[NotificationService] handled user.created');
            return;
        }

        console.warn('[NotificationService] received unsupported event type', event.type);
    }
}
